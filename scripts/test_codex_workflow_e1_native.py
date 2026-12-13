"""Isolated E1 evidence on Linux with real Codex and a loopback model fixture."""
from contextlib import ExitStack
from ctypes import CDLL
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from select import POLLIN, poll
from tempfile import TemporaryDirectory
from threading import Lock, Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen
import json
import os
import shlex
import signal
import socket
import struct
import subprocess
import sys
import time

REPO = Path(__file__).resolve().parents[1]
KEEL = REPO / "bin/keel.js"
WIRE = "keel-codex-workflow/v1"
ROLE = "e1-writer"
ATTEMPT = "neutral-document.a1"
PROMPT = "Edit the isolated neutral document."
HEX = sha256(b"approved fixture identity v1").hexdigest()

# Keep the tool sandbox open with an anchor while the actual writer parent
# exits. The controller supervises all three fixed fixture processes.
WRITER = """
from pathlib import Path
import os, subprocess, sys, time

trial = Path(__file__).parent
def await_release(name):
    deadline = time.monotonic() + 28
    while not (trial / name).is_file():
        assert time.monotonic() < deadline
        time.sleep(.025)

stage = trial / "work" / "stage"
if sys.argv[1] == "anchor":
    (stage / "anchor.pid").write_text(str(os.getpid()))
    parent = subprocess.Popen([sys.executable, __file__, "parent"])
    assert parent.wait(timeout=28) == 0
    await_release("release-anchor")
elif sys.argv[1] == "child":
    (stage / "child.pid").write_text(str(os.getpid()))
    await_release("release-child")
    with (stage / "artifact.txt").open("x") as stream:
        stream.write("late neutral fixture write\\n")
        stream.flush()
        os.fsync(stream.fileno())
else:
    (stage / "parent.pid").write_text(str(os.getpid()))
    subprocess.Popen([sys.executable, __file__, "child"], start_new_session=True,
                     stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    await_release("release-parent")
"""

RPC = """
const {connect}=require(process.argv[1]);
(async()=>{
 const client=await connect(process.argv[2]);
 try {
  const host=await client.call('initialize',{clientInfo:{name:'keel',version:'1'},capabilities:{experimentalApi:true}});
  client.notify('initialized');
  const method=process.argv[3];
  const result=await client.call(method,JSON.parse(process.argv[4]));
  if (method==='thread/start') await client.call('thread/name/set',{threadId:result.thread.id,name:'E1 neutral fixture'});
  console.log(JSON.stringify({host,result}));
 } finally { client.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
"""


def until(probe, timeout=15):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        observed = probe()
        if observed:
            return observed
        time.sleep(0.05)
    raise AssertionError("fixture observation deadline")


def emit(name, **facts):
    print(json.dumps({"check": name, **facts}, sort_keys=True), flush=True)


class FixtureHandler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_POST(self):
        request = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if self.path == "/front/input":
            self.handle_front_input(request)
        elif self.path == "/v1/responses":
            self.handle_model()
        else:
            self.send_error(404)

    def handle_front_input(self, request):
        with self.server.admission:
            if self.server.frozen:
                self.reply(423, json.dumps({"state": "refused", "reason": "deployment-frozen"}), "application/json")
                return
            assert request == {"record": ATTEMPT, "text": PROMPT}
            result = self.server.deliver(request["record"], request["text"])
        self.reply(200, json.dumps(result), "application/json")

    def handle_model(self):
        self.server.model_calls += 1
        count = self.server.model_calls
        response = {"id": f"e1-response-{count}", "usage": {
            "input_tokens": 0, "input_tokens_details": None,
            "output_tokens": 0, "output_tokens_details": None, "total_tokens": 0,
        }}

        def answer(attempt, phase="final_answer", suffix=""):
            message = json.dumps({"attemptId": attempt, "result": "neutral fixture report"})
            return {"type": "message", "role": "assistant", "id": f"e1-answer-{count}{suffix}", "phase": phase,
                    "content": [{"type": "output_text", "text": message}]}

        if self.server.upgrade:
            items = [answer(getattr(self.server, "report_attempt", ATTEMPT))]
        elif count == 1:
            command = shlex.join([sys.executable, str(self.server.writer), "anchor"])
            items = [{"type": "function_call", "name": "exec_command", "call_id": "e1-writer",
                      "arguments": json.dumps({"cmd": command, "yield_time_ms": 1000})}]
        elif count == 2:
            items = [answer(ATTEMPT)]
        else:
            case = self.server.negative_case
            if case == "wrong-attempt":
                items = [answer(ATTEMPT)]
            elif case == "no-answer":
                items = [answer(case, "commentary")]
            else:
                assert case == "ambiguous"
                items = [answer(case), answer(case, suffix="-other")]

        events = [
            {"type": "response.created", "response": response},
            *({"type": "response.output_item.done", "item": item} for item in items),
            {"type": "response.completed", "response": response},
        ]
        body = "".join(f"event: {event['type']}\ndata: {json.dumps(event)}\n\n" for event in events)
        self.reply(200, body, "text/event-stream")

    def reply(self, status, value, media):
        body = value.encode()
        self.send_response(status)
        self.send_header("Content-Type", media)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def exited(fd, milliseconds=0):
    waiter = poll()
    waiter.register(fd, POLLIN)
    return bool(waiter.poll(milliseconds))


def own_pidfd(records, name, writer, stack):
    marker = records / f"{name}.pid"

    def check():
        if not marker.is_file() or not marker.read_text().strip():
            return None
        inner_pid = marker.read_text().strip()
        # The tool runs in its own PID namespace. Identify the outer PID by the
        # unique fixture program/argument and confirm the inner PID it reported.
        for process_dir in Path("/proc").iterdir():
            if not process_dir.name.isdecimal():
                continue
            try:
                args = (process_dir / "cmdline").read_bytes().split(b"\x00")
                if args[-3:] != [os.fsencode(writer), name.encode(), b""]:
                    continue
                status = (process_dir / "status").read_text()
                namespace_pids = next(line.split()[1:] for line in status.splitlines() if line.startswith("NSpid:"))
                if namespace_pids[-1] == inner_pid:
                    return int(process_dir.name)
            except (FileNotFoundError, PermissionError, ProcessLookupError):
                continue
        return None

    pid = until(check)
    fd = os.pidfd_open(pid)
    stack.callback(os.close, fd)
    assert not exited(fd) and check() == pid
    return pid, fd


def stop_host(process):
    if process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=8)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=5)


def exercise_adoption(cli, rpc, control, root, repo, alias, stage):
    def approved(action, plan):
        file = root / f"{action}.json"
        file.write_text(json.dumps(plan))
        return cli(action, "--plan", file)

    def start_thread(**settings):
        return rpc("thread/start", cwd=str(repo), permissions="e1", **settings)["thread"]["id"]

    def index_thread(thread):
        rpc("turn/start", threadId=thread, input=[{"type": "text", "text": "Neutral foreground probe"}])
        until(lambda: rpc("thread/read", threadId=thread, includeTurns=False)["thread"]["status"]["type"] == "idle")

    def dispatch(record, proof, *flags, **expectation):
        return cli("deliver", "--record", record, "--text", PROMPT, "--expect-result",
                   "--workflow-contract", WIRE, "--registration", proof, "--request-digest", HEX,
                   *flags, **expectation)

    source = start_thread()
    original_plan = cli("inspect-registration", "--thread", source, "--socket", alias,
                        "--authority", "isolated-adoption")
    policy = original_plan["nativePolicy"]
    assert policy["approvalPolicy"] == "never" and policy["activePermissionProfile"]["id"] == "e1"
    assert policy["sandbox"]["writableRoots"] == [str(stage)]
    approved("register", original_plan)
    assert cli("capabilities")["state"] == "supported"
    first = dispatch(ATTEMPT, original_plan["id"])
    until(lambda: cli("result", "--record", ATTEMPT)["resultObservation"]["state"] == "available")
    before = cli("result", "--record", ATTEMPT)
    assert (before["thread"], before["turn"]) == (source, first["turn"])

    mismatch = start_thread(approvalPolicy="on-request")
    index_thread(mismatch)
    wrong_policy = ("--thread", mismatch, "--generation", "0")
    denied = cli("adopt", *wrong_policy)
    assert denied["state"] == "preview"
    cli("adopt", *wrong_policy, "--confirm", denied["confirm"], error="policy mismatch")
    assert cli("doctor", "--thread", source, "--generation", "0")["matches"] == {"thread": True, "generation": True}

    target = start_thread()
    index_thread(target)
    selection = ("--thread", target, "--generation", "0")
    preview = cli("adopt", *selection)
    assert preview["state"] == "preview"
    adopted = cli("adopt", *selection, "--confirm", preview["confirm"])
    assert (adopted["state"], adopted["thread"], adopted["generation"]) == ("adopted", target, 1)
    doctor = cli("doctor", "--thread", target, "--generation", "1")
    assert doctor["matches"] == {"thread": True, "generation": True}
    assert cli("result", "--record", ATTEMPT) == before
    assert cli("capabilities")["reason"] == "registration-unverified"
    dispatch("before-qualification", original_plan["id"], "--generation", "1", error="registration mismatch")

    new_plan = cli("inspect-upgrade", "--thread", target, "--socket", alias,
                   "--authority", "separate-isolated-qualification")
    assert new_plan["nativePolicy"] == policy
    new = approved("upgrade", new_plan)
    assert cli("capabilities")["registration"] == new["plan"]
    dispatch("stale-plan", original_plan["id"], "--generation", "1", error="registration mismatch")
    dispatch("stale-generation", new["plan"], "--generation", "0", error="generation-mismatch")
    dispatch(ATTEMPT, new["plan"], "--generation", "1", error="historical delivery is read-only")
    assert control.model_calls == 3

    control.report_attempt = "qualified-successor.a2"
    new_turn = dispatch(control.report_attempt, new["plan"], "--generation", "1")
    assert new_turn["thread"] == target
    until(lambda: cli("result", "--record", control.report_attempt)["resultObservation"]["state"] == "available")
    assert cli("result", "--record", ATTEMPT) == before
    assert control.model_calls == 4
    emit("adopt", host="0.173.0", generation=1, policy_unchanged=True, original_receipt=True,
         successor_result=True, policy_mismatch="refused", stale_plan="refused", stale_generation="refused",
         replay="refused", model_calls=control.model_calls)


def run_fixture(binary, mixed_binary=None, upgrade=False, adopt=False):
    # Adopt the intentionally detached fixture grandchild so it can be reaped.
    assert CDLL(None, use_errno=True).prctl(36, 1, 0, 0, 0) == 0
    with ExitStack() as stack:
        root = Path(stack.enter_context(TemporaryDirectory(prefix="keel-e1-")))
        repo = root / "work"
        stage = repo / "stage"
        profile = root / "profile"
        home = root / "home"
        scratch = root / "tmp"
        for directory in (repo, stage, profile, home, scratch):
            directory.mkdir(mode=0o700)
        writer = root / "writer.py"
        writer.write_text(WRITER)
        alias = root / "codex.sock"
        control = stack.enter_context(ThreadingHTTPServer(("127.0.0.1", 0), FixtureHandler))
        control.admission = Lock()
        control.model_calls = 0
        control.upgrade = upgrade or adopt
        control.frozen = False
        control.writer = writer
        service = Thread(target=control.serve_forever, daemon=True)
        service.start()
        stack.callback(service.join)
        stack.callback(control.shutdown)
        deny_proxy = stack.enter_context(socket.socket(socket.AF_INET))
        deny_proxy.bind(("127.0.0.1", 0))
        proxy = f"http://127.0.0.1:{deny_proxy.getsockname()[1]}"
        env = dict(PATH=os.environ["PATH"], HOME=str(home), CODEX_HOME=str(profile), TMPDIR=str(scratch),
                   HTTP_PROXY=proxy, HTTPS_PROXY=proxy, ALL_PROXY=proxy, NO_PROXY="127.0.0.1,localhost")
        if adopt:
            aliases = root / "aliases"
            aliases.mkdir()
            (aliases / "codex-linux-sandbox").symlink_to(binary)
            env["PATH"] = str(aliases) + os.pathsep + env["PATH"]
        assert subprocess.check_output([binary, "--version"], env=env, text=True).strip() == "codex-cli 0.173.0"
        (profile / "config.toml").write_text(f"""
approval_policy = "never"
default_permissions = "e1"
model = "fixture"
model_provider = "isolated"
[permissions.e1.filesystem]
":minimal" = "read"
{json.dumps(str(root))} = "read"
{json.dumps(str(binary))} = "read"
{json.dumps(str(stage))} = "write"
[permissions.e1.network]
enabled = false
[model_providers.isolated]
name = "E1 loopback"
base_url = "http://127.0.0.1:{control.server_port}/v1"
wire_api = "responses"
requires_openai_auth = false
request_max_retries = 0
stream_max_retries = 0
[projects.{json.dumps(str(repo))}]
trust_level = "trusted"
""")
        if upgrade:
            config = profile / "config.toml"
            settings = config.read_text().split("[model_providers.isolated]")[1]
            config.write_text('approval_policy = "on-request"\nsandbox_mode = "workspace-write"\n'
                              'model = "fixture"\nmodel_provider = "isolated"\n[model_providers.isolated]' + settings)
        subprocess.run(["git", "init", "-q", str(repo)], check=True)
        subprocess.run(["node", KEEL, "role", "--set", ROLE], cwd=repo, env=env, check=True,
                       stdout=subprocess.DEVNULL)

        def start_host(executable, name):
            output = stack.enter_context((root / f"{name}.log").open("w+"))
            process = subprocess.Popen([executable, "app-server", "--listen", f"unix://{alias}"],
                                       cwd=repo, env=env, stdout=output, stderr=output, start_new_session=True)
            stack.callback(stop_host, process)
            until(lambda: alias.exists() or process.poll() is not None)
            if process.poll() is not None:
                output.seek(0)
                raise AssertionError(output.read())
            with socket.socket(socket.AF_UNIX) as peer:
                peer.connect(str(alias))
                credentials = peer.getsockopt(socket.SOL_SOCKET, socket.SO_PEERCRED, 12)
                assert struct.unpack("3i", credentials)[:2] == (process.pid, os.geteuid())
            return process

        def rpc(method, **params):
            result = subprocess.check_output(
                ["node", "-e", RPC, REPO / "src/core/codex-host.js", str(alias), method, json.dumps(params)],
                cwd=repo, env=env, text=True, timeout=12)
            response = json.loads(result)
            if method == "thread/start":
                emit("native-identity", user_agent=response["host"]["userAgent"])
            return response["result"]

        def cli(action, *args, error=None, keel=KEEL):
            scope = [] if action in ("register", "upgrade", "rollback-upgrade") else ["--repo", repo, "--role", ROLE]
            response = subprocess.run(["node", keel, "codex", action, *scope, *args, "--json"],
                                      cwd=repo, env=env, text=True, capture_output=True, timeout=22)
            if error is not None:
                assert response.returncode == 1 and error in response.stderr, response
                return response.returncode
            assert response.returncode == 0, response
            return json.loads(response.stdout)

        host = start_host(binary, "supported")
        if adopt:
            exercise_adoption(cli, rpc, control, root, repo, alias, stage)
            return
        if upgrade:
            thread = cli("start", "--socket", alias)["thread"]
            original = cli("deliver", "--record", "before", "--text", "Return one short report.")
            until(lambda: cli("status", "--record", "before", "--observe")["observation"]["state"] == "completed")
            assert cli("capabilities")["state"] == "unsupported"
            stop_host(host)
            host = start_host(binary, "before-upgrade")
            plan = cli("inspect-upgrade", "--thread", thread, "--socket", alias,
                       "--authority", "isolated-upgrade")
            assert plan["historyCount"] == 1
            plan_path = root / "upgrade.json"
            plan_path.write_text(json.dumps(plan))
            assert cli("upgrade", "--plan", plan_path)["state"] == "upgraded"
            assert cli("rollback-upgrade", "--plan", plan_path)["state"] == "rolled-back"
            assert cli("upgrade", "--plan", plan_path)["state"] == "upgraded"
            stop_host(host)
            start_host(binary, "after-upgrade")
            cap = cli("capabilities")
            assert cap["state"] == "supported" and cap["registration"] == plan["id"]
            assert cap["thread"] == thread and cap["worktree"] == str(repo)
            assert cli("status", "--record", "before")["turn"] == original["turn"]
            args = ("--record", ATTEMPT, "--text", "Report the result.", "--expect-result",
                    "--workflow-contract", WIRE, "--registration", plan["id"], "--request-digest", HEX)
            first = cli("deliver", *args)
            assert first["thread"] == thread and first["state"] == "delivered"
            assert cli("deliver", *args)["turn"] == first["turn"]
            until(lambda: cli("result", "--record", ATTEMPT)["resultObservation"]["state"] == "available")
            assert control.model_calls == 2
            emit("upgrade", restarts=2, old_receipt=True, same_thread=True, model_calls=2,
                 workflow_turns=1, policy=plan["nativePolicy"]["approvalPolicy"])
            return

        native = rpc("thread/start", cwd=str(repo), permissions="e1")
        thread = native["thread"]["id"]
        plan = cli("inspect-registration", "--thread", thread, "--socket", alias,
                   "--authority", "https://github.com/TanglmChris/keel/issues/544")
        assert plan["nativePolicy"]["activePermissionProfile"]["id"] == "e1"
        assert plan["nativePolicy"]["sandbox"]["writableRoots"] == [str(stage)]
        assert plan["nativePolicy"]["approvalPolicy"] == "never"
        plan_path = root / "plan.json"
        plan_path.write_text(json.dumps(plan))
        assert cli("register", "--plan", plan_path)["thread"] == thread
        cap = cli("capabilities")
        assert (cap["state"], cap["contract"], cap["hostVersion"]) == ("supported", WIRE, "0.173.0"), cap
        emit("capability", wire=WIRE, native=cap["hostVersion"], registration=plan["id"],
             stop=cap["capabilities"]["stopWrite"], frontend=cap["capabilities"]["frontendInput"])

        def deliver(record=ATTEMPT, text=PROMPT, **options):
            return cli("deliver", "--record", record, "--text", text, "--expect-result",
                       "--workflow-contract", WIRE, "--registration", plan["id"], "--request-digest", HEX, **options)

        control.deliver = deliver
        front = f"http://127.0.0.1:{control.server_port}/front/input"
        with urlopen(Request(front, data=json.dumps({"record": ATTEMPT, "text": PROMPT}).encode()), timeout=12) as response:
            first = json.load(response)
        assert first["state"] == "delivered" and first["thread"] == thread
        turn = first["turn"]
        assert first["workflow"]["requestDigest"] == HEX
        replay = deliver()
        assert replay["state"] == "already-delivered" and replay["turn"] == turn
        assert deliver(text="different", error="workflow request conflict") == 1
        emit("acceptance", first=first["state"], repeat=replay["state"], original_turn=turn, conflict="refused")

        parent_pid, parent = own_pidfd(stage, "parent", writer, stack)
        child_pid, child = own_pidfd(stage, "child", writer, stack)
        anchor_pid, anchor = own_pidfd(stage, "anchor", writer, stack)

        def drain_child():
            if not exited(child):
                signal.pidfd_send_signal(child, signal.SIGTERM)
                assert exited(child, 4000)
            try:
                os.waitpid(child_pid, 0)
            except ChildProcessError:
                # A runtime subreaper can reap it first; the pidfd proves exit.
                pass

        stack.callback(drain_child)
        (root / "release-parent").touch()
        assert exited(parent, 5000)
        answer = until(lambda: (reply if (reply := cli("result", "--record", ATTEMPT))["resultObservation"]["state"] == "available" else None))
        assert answer["turn"] == turn and answer["resultObservation"]["text"] == "neutral fixture report"
        status = cli("status", "--record", ATTEMPT, "--observe")
        artifact = stage / "artifact.txt"
        assert status["observation"]["state"] == "completed"
        assert status["stopObservation"]["state"] == "unknown"
        assert not exited(child) and not exited(anchor) and not artifact.exists()
        emit("old-child", thread=thread, turn=turn, parent_pid=parent_pid, child_pid=child_pid,
             anchor_pid=anchor_pid, parent_exited=True, child_exited=False,
             native_turn="completed", terminals=status["observation"]["backgroundTerminals"],
             result="available", stop="unknown")

        with control.admission:
            control.frozen = True
        try:
            urlopen(Request(front, data=json.dumps({"record": "second", "text": "frozen frontend input"}).encode()), timeout=5)
        except HTTPError as blocked:
            assert blocked.code == 423 and json.load(blocked)["reason"] == "deployment-frozen"
        else:
            raise AssertionError("frozen input was accepted")
        view = cli("view", "--record", ATTEMPT)["viewObservation"]
        assert view["state"] == "available" and view["turn"]["id"] == turn
        assert any("neutral fixture report" in entry.get("text", "") for entry in view["turn"]["items"])
        cli("view", "--record", ATTEMPT, "--text", "attempted input", error="read-only")
        history = rpc("thread/turns/list", threadId=thread, itemsView="notLoaded")["data"]
        assert [item["id"] for item in history] == [turn] and control.model_calls == 2
        emit("frozen-front-door", refused=423, native_turns=len(history),
             model_requests=control.model_calls, exact_read=True)

        (root / "release-child").touch()
        assert exited(child, 5000)
        (root / "release-anchor").touch()
        assert exited(anchor, 5000)
        expected = b"late neutral fixture write\n"
        assert artifact.read_bytes() == expected
        emit("deployment-stop", observed_exits=[parent_pid, child_pid, anchor_pid], writer_domain="three-known-fixture-processes",
             artifact_sha256=sha256(expected).hexdigest(), evidence_source="pidfd-and-filesystem")
        assert cli("status", "--record", ATTEMPT, "--observe")["stopObservation"]["state"] == "unknown"

        def turn_items(original_turn):
            reply = rpc("thread/items/list", threadId=thread, turnId=original_turn, sortDirection="desc", limit=50)
            assert reply.get("nextCursor") is None
            rows = reply["data"]
            assert all(row["turnId"] == original_turn for row in rows)
            return [row["item"] for row in rows]

        def after_late_item():
            items = turn_items(turn)
            if items and items[0]["type"] == "commandExecution":
                return items
            return None

        items = until(after_late_item)
        kinds = [(item["type"], item.get("phase")) for item in items]
        assert kinds.count(("agentMessage", "final_answer")) == 1
        after = cli("result", "--record", ATTEMPT)
        emit("late-tool-result", thread=thread, turn=turn, record=ATTEMPT, kinds=kinds,
             before=answer["resultObservation"], after=after["resultObservation"],
             writer_exits=[parent_pid, child_pid, anchor_pid], provider_requests=control.model_calls)
        assert (after["thread"], after["turn"], after["record"]) == (thread, turn, ATTEMPT)
        assert after["resultObservation"] == answer["resultObservation"], "late E1 term hid the original answer"
        assert after["stopObservation"]["state"] == "unknown"
        assert control.model_calls == 2

        # The closed test front door stays frozen. These separate negative turns
        # are submitted only by the fixture operator on its private test host.
        negative = {"wrong-attempt": 1, "no-answer": 0, "ambiguous": 2}
        for case, expected_answers in negative.items():
            control.negative_case = case
            refused = deliver(case)
            assert refused["state"] == "delivered" and refused["thread"] == thread
            until(lambda: cli("status", "--record", case, "--observe")["observation"]["state"] == "completed")
            items = turn_items(refused["turn"])
            finals = [item for item in items if item["type"] == "agentMessage" and item.get("phase") == "final_answer"]
            result = cli("result", "--record", case)
            assert len(finals) == expected_answers, (case, items)
            if case == "wrong-attempt":
                assert json.loads(finals[0]["text"])["attemptId"] == ATTEMPT
            assert (result["thread"], result["turn"], result["record"]) == (thread, refused["turn"], case)
            assert result["resultObservation"] == {"state": "unavailable", "reason": "no-valid-final-result"}
            emit("invalid-final-result", case=case, turn=refused["turn"], final_answer_count=len(finals),
                 result=result["resultObservation"])
        legacy = root / "baseline"
        legacy.mkdir()
        archive = subprocess.check_output(["git", "archive", "v5.234.1"], cwd=REPO)
        subprocess.run(["tar", "-x", "-C", legacy], input=archive, check=True)
        assert deliver("legacy-client", error="Unknown argument --workflow-contract", keel=legacy / "bin/keel.js") == 1
        assert cli("status", "--record", "legacy-client")["state"] == "unrecorded"
        emit("mixed-keel", baseline="5.234.1", outcome="refused", native_turns_added=0)
        stop_host(host)
        assert not alias.exists()
        offline = cli("status", "--record", ATTEMPT, "--observe")
        assert offline["state"] == "delivered" and offline["turn"] == turn and offline["observation"]["state"] == "unknown"
        assert cli("result", "--record", ATTEMPT)["resultObservation"]["state"] == "unknown"
        assert cli("view", "--record", ATTEMPT)["viewObservation"]["state"] == "unknown"
        assert deliver()["state"] == "already-delivered"
        emit("unreachable", receipt=offline["state"], native=offline["observation"]["state"], replay="same-receipt")

        if mixed_binary:
            mixed = start_host(mixed_binary, "mixed")
            cap = cli("capabilities")
            assert cap["state"] == "unsupported" and cap["hostVersion"] and cap["hostVersion"] != "0.173.0", cap
            assert deliver("mixed-native", error="unsupported Codex host version") == 1
            assert cli("status", "--record", "mixed-native")["state"] == "unrecorded"
            stop_host(mixed)
            emit("mixed-native", actual=cap["hostVersion"], outcome="refused", native_turns_added=0)
        assert control.model_calls == 5


if __name__ == "__main__":
    selected = Path(os.environ["KEEL_E1_CODEX_BIN"]).resolve(strict=True)
    incompatible = os.environ.get("KEEL_E1_MIXED_CODEX_BIN")
    assert not {"--adopt", "--upgrade"}.issubset(sys.argv[1:]), "choose one native acceptance scenario"
    run_fixture(selected, Path(incompatible).resolve(strict=True) if incompatible else None,
                upgrade="--upgrade" in sys.argv[1:], adopt="--adopt" in sys.argv[1:])
