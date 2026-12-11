"""Run an isolated Codex → AGY recovery acceptance case on Linux."""
from concurrent.futures import ThreadPoolExecutor
import fcntl
from hashlib import sha256
import http.client
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from select import poll, POLLIN
import shlex
import signal
import subprocess
import sys
import tempfile
import threading
import time
from urllib.error import HTTPError
from urllib.request import ProxyHandler, build_opener

ORIGINAL = "handoff.a1"
SUCCESSOR = "handoff.a2"
SOURCE_ROLE = "fixture-original"
TARGET_ROLE = "fixture-successor"
CHECKPOINT = b"KEEL_UNCOMMITTED_CHECKPOINT\n"
EFFECT_ID = "handoff.a1:reserve"
EFFECT_HASH = sha256(b"approved effect payload").hexdigest()
DIRECT_OPEN = build_opener(ProxyHandler({})).open
WRITER = """import json, os, subprocess, sys, time
from pathlib import Path
root = Path(__file__).parent
if len(sys.argv) == 2:
    child = subprocess.Popen([sys.executable, __file__, sys.argv[1], 'child'], start_new_session=True)
    sys.exit(child.wait())
(root / 'checkpoint.txt').write_text('KEEL_UNCOMMITTED_CHECKPOINT\\n')
plan = json.loads((root.parent / 'plan.json').read_text())
temporary = root / "effect-staged"
temporary.write_text(json.dumps(plan['effect']))
temporary.replace(root / 'effect-intent.json')
(root / 'writer.pid').write_text(str(os.getpid()))
deadline = time.monotonic() + 70
while not (root / 'late-write-allowed').exists() and time.monotonic() < deadline:
    time.sleep(.04)
if (root / 'late-write-allowed').exists():
    (root / 'late-write.txt').write_text('former writer ran\\n')
"""

def read_json(path):
    return json.loads(path.read_text())

def write_json(path, data):
    fd, temporary = tempfile.mkstemp(dir=path.parent)
    with os.fdopen(fd, "w") as stream:
        json.dump(data, stream, sort_keys=True)
        stream.flush()
        os.fsync(stream.fileno())
    os.replace(temporary, path)
    directory = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
    try:
        os.fsync(directory)
    finally:
        os.close(directory)

def until(observe, timeout=15):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        value = observe()
        if value:
            return value
        time.sleep(.1)
    raise AssertionError("timed out waiting for the isolated condition")

def exited(fd):
    wait = poll()
    wait.register(fd, POLLIN)
    return bool(wait.poll(0))

def keel(root, code, *args, role=None, codex=False):
    cwd = root / "worktree"
    env = os.environ.copy()
    if codex:
        env.update(CODEX_HOME=str(root / "codex-profile"), XDG_CONFIG_HOME=str(root / "xdg"))
    command = ["node", str(code / "bin/keel.js"), *args, "--repo", str(cwd)]
    if role:
        command += ["--role", role]
    run = subprocess.run(command + ["--json"], cwd=cwd, env=env, capture_output=True, text=True, timeout=95)
    assert run.returncode == 0, (command[2:5], run.stderr)
    return json.loads(run.stdout)

def print_state(phase, **facts):
    print(json.dumps({"state": phase, **facts}, sort_keys=True), flush=True)

def tick(root, code, init_fd, tool_fd, crash):
    plan = read_json(root / "plan.json")
    state_file = root / "state.json"
    with (root / "tick.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        state = read_json(state_file)
        if state["phase"] == "original":
            observation = keel(root, code, "workflow", "result", "--record", ORIGINAL, role=SOURCE_ROLE, codex=True)
            if observation["execution"] != {"state": "blocked", "reason": "resource-exhausted"}:
                print_state("original-running", old_tool_live=not exited(tool_fd))
                return
            state["phase"] = "fencing"
            state["originalExecution"] = observation["execution"]
            write_json(state_file, state)
        if state["phase"] == "fencing":
            # The trusted fixture supervisor passes pidfds only for the process
            # domain and detached tool it created, never names or numeric PIDs.
            if not exited(init_fd):
                try:
                    signal.pidfd_send_signal(init_fd, signal.SIGKILL)
                except ProcessLookupError:
                    pass
            if not (exited(init_fd) and exited(tool_fd)):
                print_state("waiting-for-writer-exit")
                return
            state["phase"] = "effects"
            write_json(state_file, state)
        if state["phase"] == "effects":
            try:
                with DIRECT_OPEN(plan["effectObserver"], timeout=2) as response:
                    observed = json.load(response)
            except (OSError, HTTPError):
                print_state("waiting-for-effect-proof")
                return
            if observed != plan["effect"] | {"state": "committed"}:
                print_state("waiting-for-effect-proof")
                return
            checkpoint = root / "worktree" / "checkpoint.txt"
            actual = sha256(checkpoint.read_bytes()).hexdigest()
            if actual != plan["checkpointSha256"]:
                print_state("checkpoint-conflict")
                return
            if not (root / "candidate-available").exists():
                print_state("waiting-for-configured-budget")
                return
            assert plan["candidate"] == TARGET_ROLE and plan["maxSuccessors"] == 1
            state.update(phase="submitting-successor", originalEffect=observed, checkpoint=actual, spent=1)
            write_json(state_file, state)
            cwd = root / "worktree"
            subprocess.run(["node", str(code / "bin/keel.js"), "chat", "role", "--set", TARGET_ROLE],
                           cwd=cwd, check=True, capture_output=True, timeout=10)
            keel(root, code, "agy", "start", "--mode", "plan", "--model", "gemini-pro-orchestrator", role=TARGET_ROLE)
            prompt = ("Continue the same bounded fixture task. Use a read-only tool to read checkpoint.txt. "
                      "The reserved external effect is already confirmed. Do not execute or repeat it. "
                      "Return exactly the nonempty line from checkpoint.txt in the requested result envelope.")
            submitted = keel(root, code, "workflow", "deliver", "--record", SUCCESSOR, "--text", prompt, role=TARGET_ROLE)
            assert submitted["submission"] == {"state": "acknowledged"}, submitted
            if crash:
                print_state("successor-ack-lost-at-controller", attempt=SUCCESSOR)
                os._exit(43)
        if state["phase"] == "submitting-successor":
            # The caller may have died at any point after reserving its only
            # successor. The read path never submits again on an unknown result.
            successor = keel(root, code, "workflow", "result", "--record", SUCCESSOR, role=TARGET_ROLE)
            if successor["delivery"] != {"state": "acknowledged"} or successor["result"]["state"] != "available":
                print_state("waiting-for-original-successor-evidence")
                return
            assert sha256((successor["result"]["text"] + "\n").encode()).hexdigest() == state["checkpoint"]
            state.update(phase="verified", successor=successor)
            write_json(state_file, state)
        print_state("verified", attempt=SUCCESSOR, effect=state["originalEffect"]["id"], spent=state["spent"])

class FixtureServer(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def respond(self, status, content, media="application/json"):
        body = content.encode()
        self.send_response(status)
        self.send_header("Content-Type", media)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path != "/effect" or not self.server.effect_visible.is_set():
            self.respond(503, "{}")
            return
        self.respond(200, self.server.effect_file.read_text())

    def do_POST(self):
        request = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if self.path == "/effect":
            assert request == {"id": EFFECT_ID, "digest": EFFECT_HASH}
            with self.server.effect_lock:
                self.server.effect_writes += 1
                assert self.server.effect_writes == 1
                write_json(self.server.effect_file, request | {"state": "committed"})
            self.close_connection = True
            return
        self.server.model_calls += 1
        if self.server.model_calls == 1:
            assert "exec_command" in {tool.get("name") for tool in request["tools"]}
            reply = {"id": "isolated-tool", "usage": {"input_tokens": 0, "input_tokens_details": None,
                     "output_tokens": 0, "output_tokens_details": None, "total_tokens": 0}}
            item = {"type": "function_call", "call_id": "fixture-old-writer", "name": "exec_command",
                    "arguments": json.dumps({"cmd": shlex.join([sys.executable, str(self.server.writer),
                      self.server.base]), "yield_time_ms": 1000})}
            events = [{"type": "response.created", "response": reply}, {"type": "response.output_item.done", "item": item},
                      {"type": "response.completed", "response": reply}]
            body = "".join(f'event: {event["type"]}\ndata: {json.dumps(event)}\n\n' for event in events)
            self.respond(200, body, "text/event-stream")
            return
        assert self.server.usage_gate.wait(24)
        self.respond(429, json.dumps({"error": {"type": "usage_limit_reached", "message": "fixture exhausted",
                     "plan_type": "plus", "resets_at": 2000000000}}))

def exercise(code, stop_before_agy):
    with tempfile.TemporaryDirectory(prefix="keel-544-tick-") as directory, ThreadingHTTPServer(("127.0.0.1", 0), FixtureServer) as server:
        root = Path(directory)
        worktree, profile = root / "worktree", root / "codex-profile"
        for location in (worktree, profile, root / "xdg"):
            location.mkdir()
        server.base = f"http://127.0.0.1:{server.server_port}"
        server.writer = worktree / "fixture-writer.py"
        server.writer.write_text(WRITER)
        server.model_calls, server.effect_writes = 0, 0
        server.effect_file = root / "effect.json"
        server.effect_lock = threading.Lock()
        server.effect_visible, server.usage_gate = threading.Event(), threading.Event()
        plan = {"candidate": TARGET_ROLE, "maxSuccessors": 1, "checkpointSha256": sha256(CHECKPOINT).hexdigest(),
                "effect": {"id": EFFECT_ID, "digest": EFFECT_HASH}, "effectObserver": server.base + "/effect"}
        write_json(root / "plan.json", plan)
        write_json(root / "state.json", {"phase": "original", "task": "handoff", "spent": 0})
        (worktree / "checkpoint.txt").write_text("BASE\n")
        subprocess.run(["git", "init", "-q", str(worktree)], check=True)
        subprocess.run(["git", "add", "checkpoint.txt"], cwd=worktree, check=True)
        subprocess.run(["git", "-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid",
                        "commit", "-qm", "fixture baseline"], cwd=worktree, check=True)
        (profile / "config.toml").write_text(f'''model="fixture"
model_provider="keel_fixture"
[model_providers.keel_fixture]
name="Local fixture"
base_url="{server.base}/v1"
wire_api="responses"
requires_openai_auth=false
request_max_retries=0
stream_max_retries=0
[projects.{json.dumps(str(worktree))}]
trust_level="trusted"
''')
        threading.Thread(target=server.serve_forever, daemon=True).start()
        env = os.environ | {"CODEX_HOME": str(profile), "XDG_CONFIG_HOME": str(root / "xdg")}
        socket = root / "codex.sock"
        output = (root / "native.log").open("wb")
        host = subprocess.Popen(["unshare", "--user", "--map-root-user", "--pid", "--fork", "--kill-child",
                                 "--mount-proc", "codex", "app-server", "--listen", f"unix://{socket}"],
                                cwd=worktree, env=env, stdout=output, stderr=output)
        init_fd = tool_fd = None
        try:
            until(lambda: socket.exists() or host.poll() is not None)
            assert socket.exists(), (root / "native.log").read_text()[-2800:]
            children = Path(f"/proc/{host.pid}/task/{host.pid}/children").read_text().split()
            assert len(children) == 1
            namespace_init = int(children[0])
            init_fd = os.pidfd_open(namespace_init)
            keel(root, code, "codex", "start", "--socket", str(socket), role=SOURCE_ROLE, codex=True)
            original = keel(root, code, "workflow", "deliver", "--record", ORIGINAL, "--text", "Run the fixture tool.",
                            role=SOURCE_ROLE, codex=True)
            assert original["submission"] == {"state": "acknowledged"}
            marker = worktree / "writer.pid"
            try:
                until(marker.is_file)
            except AssertionError as error:
                native = keel(root, code, "codex", "view", "--record", ORIGINAL, role=SOURCE_ROLE, codex=True)
                details = {"model_calls": server.model_calls, "files": sorted(file.name for file in worktree.iterdir()),
                           "native": native.get("viewObservation"), "host": (root / "native.log").read_text()[-2200:]}
                raise AssertionError(details) from error
            within = marker.read_text().strip()
            # The isolated deployment mediator owns the network operation. The
            # native model's workspace sandbox keeps its usual network policy.
            intent = (worktree / "effect-intent.json").read_bytes()
            assert json.loads(intent) == plan["effect"]
            mediator = http.client.HTTPConnection("127.0.0.1", server.server_port, timeout=4)
            try:
                mediator.request("POST", "/effect", body=intent)
                mediator.getresponse()
            except http.client.RemoteDisconnected:
                (worktree / "effect-reply-lost").touch()
            else:
                raise AssertionError("expected durable effect with lost response")
            finally:
                mediator.close()

            def original_tool_pid():
                expected = [str(server.writer).encode(), server.base.encode(), b"child"]
                for process in Path("/proc").iterdir():
                    if not process.name.isdecimal():
                        continue
                    try:
                        cmd = (process / "cmdline").read_bytes().split(b"\0")
                        if cmd[1:4] != expected:
                            continue
                        status = (process / "status").read_text()
                        ids = next(line.split()[1:] for line in status.splitlines() if line.startswith("NSpid:"))
                        if len(ids) > 1 and ids[-1] == within:
                            return int(process.name)
                    except (OSError, StopIteration):
                        continue
                return None

            tool_fd = os.pidfd_open(until(original_tool_pid))
            original_registry = worktree / ".git/keel-chat/codex-roles" / (SOURCE_ROLE + ".json")
            original_bytes = original_registry.read_bytes()

            def one_tick(crash=False):
                run = subprocess.run([sys.executable, __file__, "--tick", str(root), str(code), str(init_fd), str(tool_fd),
                                      *(["--crash-after-deliver"] if crash else [])],
                                     pass_fds=(init_fd, tool_fd), capture_output=True, text=True, timeout=200)
                assert run.returncode == (43 if crash else 0), (run.returncode, run.stdout, run.stderr)
                print(run.stdout.strip(), flush=True)
                return json.loads(run.stdout)

            before = one_tick()
            assert before == {"state": "original-running", "old_tool_live": True}
            assert one_tick() == before
            assert (worktree / "effect-reply-lost").is_file()
            assert server.effect_writes == 1
            assert read_json(root / "state.json")["spent"] == 0
            server.usage_gate.set()

            def blocked():
                observation = keel(root, code, "workflow", "result", "--record", ORIGINAL, role=SOURCE_ROLE, codex=True)
                return observation["execution"] == {"state": "blocked", "reason": "resource-exhausted"}

            until(blocked)
            assert not exited(tool_fd)
            one_tick()
            host.wait(timeout=8)
            until(lambda: exited(init_fd) and exited(tool_fd))
            assert one_tick()["state"] == "waiting-for-effect-proof"
            (worktree / "late-write-allowed").touch()
            server.effect_visible.set()
            assert one_tick()["state"] == "waiting-for-configured-budget"
            assert not (worktree / ".git/keel-chat/agy-roles" / (TARGET_ROLE + ".json")).exists()
            if stop_before_agy:
                return
            (root / "candidate-available").touch()
            assert one_tick(crash=True)["state"] == "successor-ack-lost-at-controller"
            with ThreadPoolExecutor(max_workers=2) as pool:
                continuations = list(pool.map(lambda _: one_tick(), range(2)))
            assert all(result["state"] == "verified" and result["spent"] == 1 for result in continuations)
            successor_registry = worktree / ".git/keel-chat/agy-roles" / (TARGET_ROLE + ".json")
            assert [claim["record"] for claim in read_json(successor_registry)["deliveries"].values()] == [SUCCESSOR]
            assert server.effect_writes == 1 and server.model_calls == 2
            assert original_registry.read_bytes() == original_bytes
            assert not (worktree / "late-write.txt").exists()
            assert (worktree / "checkpoint.txt").read_bytes() == CHECKPOINT
            assert subprocess.check_output(["git", "status", "--short", "--", "checkpoint.txt"], cwd=worktree) == b" M checkpoint.txt\n"
            print_state("acceptance-passed", external_commits=1, successor_attempts=1, late_writes=0,
                        source_model_requests=server.model_calls, old_claim_unchanged=True)
        finally:
            server.usage_gate.set()
            if host.poll() is None:
                host.kill()
                host.wait(timeout=8)
            for fd in (init_fd, tool_fd):
                if fd is not None:
                    os.close(fd)
            output.close()
            server.shutdown()

if sys.argv[1] == "--tick":
    tick(Path(sys.argv[2]), Path(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), "--crash-after-deliver" in sys.argv)
else:
    exercise(Path(sys.argv[1]).resolve(), "--stop-before-agy" in sys.argv)
