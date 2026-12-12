"""Check the actual Codex plugin trust boundary without using personal state."""
import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


def check():
    with TemporaryDirectory(prefix="keel-hooks-") as tmp:
        base = Path(tmp)
        home = base / "profile"
        home.mkdir()
        env = dict(PATH=os.environ["PATH"], HOME=tmp, CODEX_HOME=str(home),
                   XDG_CONFIG_HOME=tmp, XDG_CACHE_HOME=tmp, CODEX_DISABLE_UPDATE_PROMPT="1")
        market = base / "market"
        for part in (".agents/plugins", "plugins/keel"):
            shutil.copytree(ROOT / part, market / part)

        def plugin(*args):
            subprocess.run(["codex", "plugin", *args], env=env, cwd=base,
                           check=True, timeout=30, stdout=subprocess.PIPE)

        def inventory():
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
                    result = send("hooks/list", dict(cwds=[tmp]), 2)["data"][0]
                    assert not result["errors"], result["errors"]
                    return result["hooks"]
                finally:
                    proc.stdin.close()
                    proc.wait(timeout=8)

        plugin("marketplace", "add", str(market))
        plugin("add", "keel@keel-marketplace")
        initial = inventory()
        assert not initial, ("skills installation still registers hooks", [h["key"] for h in initial])
        plugin("add", "keel-hooks@keel-marketplace")
        hooks = inventory()
        assert len(hooks) == 2 and {h["eventName"] for h in hooks} == {"sessionStart", "preToolUse"}
        with (home / "config.toml").open("a") as config:
            for hook in hooks:
                assert hook["pluginId"] == "keel-hooks@keel-marketplace"
                definition, content = hook["currentHash"].split("/")
                print(f'\n[hooks.state.{json.dumps(hook["key"])}]', file=config)
                print(f'trusted_hash = "{definition}"\ntrusted_content_hash = "{content}"', file=config)
        assert all(h["trustStatus"] == "trusted" for h in inventory())
        manifest = market / "plugins/keel/.codex-plugin/plugin.json"
        manifest.write_text(json.dumps(dict(json.loads(manifest.read_text()), version="99.0.0")))
        with next((market / "plugins/keel/skills").glob("*/SKILL.md")).open("a") as skill:
            skill.write("\nFixture change\n")
        plugin("add", "keel@keel-marketplace")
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
        print("PASS: skills refresh retains two trusted hooks, guard edit requires approval")


if __name__ == "__main__":
    check()
