"""Check the actual Codex plugin trust boundary without using personal state."""
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import json
import os
from pathlib import Path
import shlex
import time
import signal
import shutil
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


class Model(BaseHTTPRequestHandler):
    """Only the model is simulated. The real host executes the CLI."""
    def log_message(self, *_):
        pass

    def do_POST(self):
        request = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if self.path != "/v1/responses":
            self.send_error(404)
            return
        history = self.server.history
        history.append(request["input"])
        n = len(history)
        if n in (1, 3):
            item = dict(type="function_call", name="exec_command", call_id=f"read{n}",
                        arguments=json.dumps(dict(cmd="keel codex skill context", login=False)))
        else:
            item = dict(type="message", role="assistant", id=f"answer{n}", phase="final_answer",
                        content=[dict(type="output_text", text=f"received-{n}")])
        response = dict(id=f"response{n}", usage=dict(input_tokens=1, output_tokens=1, total_tokens=2))
        events = [dict(type="response.created", response=response),
                  dict(type="response.output_item.done", item=item),
                  dict(type="response.completed", response=response)]
        body = "".join(f"event: {e['type']}\ndata: {json.dumps(e)}\n\n" for e in events).encode()
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def check():
    with TemporaryDirectory(prefix="keel-hooks-") as tmp:
        base = Path(tmp)
        home = base / "profile"
        home.mkdir()
        env = dict(PATH=os.environ["PATH"], HOME=tmp, CODEX_HOME=str(home),
                   XDG_CONFIG_HOME=tmp, XDG_CACHE_HOME=tmp, CODEX_DISABLE_UPDATE_PROMPT="1")
        tools = base / "bin"
        tools.mkdir()
        env["PATH"] = str(tools) + os.pathsep + env["PATH"]
        cli = tools / "keel"
        def activate(root):
            entry = shlex.quote(str(root / "bin/keel.js"))
            cli.write_text(f'#!/bin/sh\nexec node {entry} "$@"\n')
            cli.chmod(0o755)
        package = Path(os.environ.get("KEEL_TEST_PACKAGE", ROOT))
        activate(package)
        def run(*args):
            return subprocess.run(["keel", *args], cwd=base, env=env, capture_output=True,
                                  text=True, timeout=10)
        version = json.loads((package / "package.json").read_text())["version"]
        listing = run("codex", "skill")
        assert "context" in listing.stdout and version in listing.stdout, listing
        for name in ("../context", "unavailable"):
            invalid = run("codex", "skill", name)
            assert invalid.returncode and not invalid.stdout
        assert "guidance.md" in run("codex", "skill", "tdd-or-test-first").stdout
        subprocess.run(["git", "init", "-q"], cwd=base, env=env, check=True)
        assert run("role", "--set", "fixture").returncode == 0
        role = run("role").stdout
        assert "fixture" in role, role
        market = base / "market"
        for part in (".agents/plugins", "plugins/keel"):
            shutil.copytree((ROOT if part.startswith(".") else package) / part, market / part)

        def plugin(*args):
            subprocess.run(["codex", "plugin", *args], env=env, cwd=base,
                           check=True, timeout=30, stdout=subprocess.PIPE)

        @contextmanager
        def server():
            with subprocess.Popen(["codex", "app-server", "--listen", "stdio://"],
                                  cwd=base, env=env, text=True, stdin=subprocess.PIPE,
                                  stdout=subprocess.PIPE) as proc:
                try:
                    def send(method, params, request_id=None):
                        message = dict(method=method, params=params)
                        if request_id:
                            message["id"] = request_id
                        print(json.dumps(message), file=proc.stdin, flush=True)
                        if request_id:
                            for line in proc.stdout:
                                reply = json.loads(line)
                                if reply.get("id") == request_id:
                                    assert "result" in reply, reply
                                    return reply["result"]
                            raise AssertionError("server closed")
                    send("initialize", dict(clientInfo=dict(name="keel", version="1"),
                                            capabilities=dict(experimentalApi=True)), 1)
                    send("initialized", {})
                    yield send, proc
                finally:
                    proc.stdin.close()
                    proc.wait(timeout=8)

        def inventory():
            with server() as (send, _):
                result = send("hooks/list", dict(cwds=[tmp]), 2)["data"][0]
                assert not result["errors"], result["errors"]
                return result["hooks"]

        plugin("marketplace", "add", str(market))
        plugin("add", "keel@keel-marketplace")
        initial = inventory()
        assert not initial, ("skills installation still registers hooks", [h["key"] for h in initial])
        socket = home / "app-server-control/app-server-control.sock"
        socket.parent.mkdir(exist_ok=True)
        proc = subprocess.Popen(["codex", "app-server", "--listen", f"unix://{socket}"],
                                cwd=base, env=env, start_new_session=True)
        try:
            for _ in range(100):
                if socket.exists():
                    break
                time.sleep(.05)
            subprocess.run(["node", ROOT / "scripts/test_codex_hook_refresh.js"],
                           cwd=base, env=env, timeout=50, check=True)
        finally:
            if proc.poll() is None:
                os.killpg(proc.pid, signal.SIGTERM)
            proc.wait(timeout=8)
        hooks = inventory()
        assert len(hooks) == 2 and {h["eventName"] for h in hooks} == {"sessionStart", "preToolUse"}
        with (home / "config.toml").open("a") as config:
            for hook in hooks:
                assert hook["pluginId"] == "keel-hooks@keel-marketplace"
                definition, content = hook["currentHash"].split("/")
                print(f'\n[hooks.state.{json.dumps(hook["key"])}]', file=config)
                print(f'trusted_hash = "{definition}"\ntrusted_content_hash = "{content}"', file=config)
        assert all(h["trustStatus"] == "trusted" for h in inventory())
        with ThreadingHTTPServer(("127.0.0.1", 0), Model) as model:
            model.history = []
            Thread(target=model.serve_forever, daemon=True).start()
            config = home / "config.toml"
            config.write_text(f'''model = "gpt-5.4"
model_provider = "fixture"
approval_policy = "never"
sandbox_mode = "read-only"
[model_providers.fixture]
name = "fixture"
base_url = "http://127.0.0.1:{model.server_port}/v1"
wire_api = "responses"
requires_openai_auth = false
request_max_retries = 0
stream_max_retries = 0
[projects.{json.dumps(tmp)}]
trust_level = "trusted"
''' + config.read_text())
            with server() as (send, proc):
                thread = send("thread/start", dict(cwd=tmp), 2)["thread"]["id"]

                def turn(index):
                    params = dict(threadId=thread, input=[dict(type="text", text=f"read-{index}")])
                    tid = send("turn/start", params, index)["turn"]["id"]
                    for line in proc.stdout:
                        event = json.loads(line)
                        if event.get("method") == "turn/completed":
                            result = event["params"]["turn"]
                            assert result["id"] == tid and result["status"] == "completed", result.get("error")
                            return
                    raise AssertionError("lost thread")

                turn(3)
                before = json.dumps(model.history[-1])
                assert version in before and "SKILL.md" in before and "Run only when explicitly invoked" in before, before[-500:]
                assert "Fixture change" not in before
                for part in ("bin", "src/core", "assets", "scripts"):
                    shutil.copytree(package / part, market / part)
                for relative in ("package.json", "plugins/keel/.codex-plugin/plugin.json"):
                    manifest = market / relative
                    manifest.write_text(json.dumps(dict(json.loads((package / relative).read_text()), version="99.0.0")))
                with (market / "plugins/keel/skills/context/SKILL.md").open("a") as skill:
                    skill.write("\nFixture change\n")
                plugin("add", "keel@keel-marketplace")
                activate(market)
                turn(4)
                after = json.dumps(model.history[-1])
                assert len(model.history) == 4 and "received-2" in after, after[-500:]
                assert "Fixture change" in after and "99.0.0" in after, after[-500:]
                assert run("role").stdout == role
                state = send("thread/read", dict(threadId=thread, includeTurns=True), 5)["thread"]
                assert state["cwd"] == tmp and len(state["turns"]) == 2
            model.shutdown()
        cache = home / "plugins/cache/keel-marketplace"
        assert (cache / "keel/99.0.0").is_dir()
        after = inventory()
        assert len(after) == 2 and all(h["trustStatus"] == "trusted" for h in after)
        assert {h["key"]: h["currentHash"] for h in after} == {h["key"]: h["currentHash"] for h in hooks}
        guard = next((cache / "keel-hooks").glob("*/scripts/pretooluse-guard.js"))
        with guard.open("a") as script:
            script.write("\n// Fixture change\n")
        changed = inventory()
        assert len(changed) == 2 and all(h["trustStatus"] == "modified" for h in changed)
        print("PASS: two turns on one thread, skills refresh retains two trusted hooks, guard edit requires approval")


if __name__ == "__main__":
    check()
