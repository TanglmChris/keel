"""Repository protocol coordination exercised through CLI and SessionStart."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import shlex
import subprocess
import tempfile

from validation.common import PROTOCOL_VERSION, ROOT, report, run_session_start_hook, session_start_context
from validation.hosts import session_start_message


def validate_protocol_upgrade_scenario() -> int:
    with tempfile.TemporaryDirectory(prefix="keel-reviewed-protocol-") as temp:
        root = Path(temp)
        main = root / "main"
        main.mkdir()
        cli = ROOT / "bin/keel.js"
        old = "<!-- keel:start version=6.0.0 -->\nOld instructions.\n<!-- keel:end -->\n"
        new = f"<!-- keel:start version={PROTOCOL_VERSION} -->\nNew instructions.\n<!-- keel:end -->\n"
        suffix = "\nProject-specific guidance stays here.\n"

        def git(where, *args):
            return subprocess.run(["git", "-C", str(where), *args], check=True,
                                  capture_output=True, text=True).stdout.strip()

        def command(where, *args, failure=None):
            result = subprocess.run(["node", str(cli), "protocol", *args, "--json"],
                                    cwd=where, capture_output=True, text=True)
            if failure:
                assert result.returncode and failure in result.stderr, result
                return None
            assert result.returncode == 0, result
            return json.loads(result.stdout)

        def hook(where, source, human=False):
            event = {"hook_event_name": "SessionStart", "source": source}
            result = run_session_start_hook(where, event, keel_cli="node " + shlex.quote(str(cli)))
            assert result.returncode == 0, result
            return session_start_message(result) if human else session_start_context(result)

        git(main, "init", "-q")
        git(main, "config", "user.email", "keel@example.test")
        git(main, "config", "user.name", "Keel Fixture")
        (main / "AGENTS.md").write_text(old + suffix)
        (main / "openspec").mkdir()
        (main / "openspec" / "config.yaml").write_text("schema: keel-spec-driven\n")
        (main / "product.txt").write_text("product\n")
        git(main, "add", ".")
        git(main, "commit", "-qm", "old protocol")
        base = git(main, "rev-parse", "HEAD")
        (main / "AGENTS.md").write_text(new + suffix)
        (main / "openspec" / "config.yaml").write_text("schema: keel-spec-driven\n# compatible policy\n")
        git(main, "commit", "-qam", "reviewed protocol")
        reviewed = git(main, "rev-parse", "HEAD")
        (main / "product.txt").write_text("not protocol\n")
        unrelated_version = f"{int(PROTOCOL_VERSION.split('.')[0]) + 1}.0.0"
        (main / "AGENTS.md").write_text(new.replace(PROTOCOL_VERSION, unrelated_version) + suffix)
        git(main, "commit", "-qam", "unrelated changes")
        invalid = git(main, "rev-parse", "HEAD")
        worktrees = {}
        for name in ("clean", "resume", "dirty", "guarded", "fixed", "pinned", "custom", "conflict", "detached"):
            worktree = root / name
            flags = ["--detach"] if name == "detached" else ["-b", name]
            git(main, "worktree", "add", "-q", *flags, str(worktree), base)
            worktrees[name] = worktree
        (worktrees["dirty"] / "product.txt").write_text("preserve user edit\n")
        guard = worktrees["guarded"] / "keel" / "guard.json"
        guard.parent.mkdir()
        guard.write_text("not a valid guard but still holds writes\n")
        dirty_protocol = (worktrees["fixed"] / "AGENTS.md")
        dirty_protocol.write_text(old.replace("6.0.0", "5.9.0") + suffix)
        git(worktrees["fixed"], "commit", "-qam", "branch protocol pinned")
        (worktrees["custom"] / "AGENTS.md").write_text(old + suffix + "Branch-specific advice.\n")
        git(worktrees["custom"], "commit", "-qam", "add branch guidance")
        (worktrees["conflict"] / "AGENTS.md").write_text(old.replace("Old instructions.", "Conflicting instructions.") + suffix)
        git(worktrees["conflict"], "commit", "-qam", "divergent protocol")
        initial = command(main, "status")
        assert initial["plan"] is None, initial
        command(worktrees["pinned"], "pin")
        command(main, "prepare", "--commit", invalid, "--auto", failure="not a protocol path")
        plan = command(main, "prepare", "--commit", reviewed)
        assert plan["mode"] == "manual", plan
        hook(worktrees["clean"], "startup")
        assert (worktrees["clean"] / "AGENTS.md").read_text() == old + suffix
        plan = command(main, "prepare", "--commit", reviewed, "--auto")
        assert plan["mode"] == "auto", plan
        with ThreadPoolExecutor(max_workers=2) as executor:
            starts = [executor.submit(hook, worktrees[name], event)
                      for name, event in (("clean", "compact"), ("resume", "resume"))]
            for start in starts:
                assert "Protocol upgrade" in start.result()
        for name in ("clean", "resume"):
            hook(worktrees[name], "startup")
            assert (worktrees[name] / "AGENTS.md").read_text() == new + suffix, name
            assert git(worktrees[name], "diff", "--name-only").splitlines() == ["AGENTS.md", "openspec/config.yaml"]
            assert not git(worktrees[name], "diff", "--cached", "--name-only")
            assert "Protocol upgrade:" not in (hook(worktrees[name], "startup", human=True) or "")
        for name in ("dirty", "guarded", "fixed", "pinned", "detached"):
            hook(worktrees[name], "startup")
        status = command(main, "status")
        assert status["plan"]["patchId"] == plan["patchId"]
        rows = {Path(row["worktree"]).name: row for row in status["worktrees"]}
        assert rows["clean"]["state"] == "applied" and rows["clean"]["sessionProtocol"] is None, rows
        assert rows["dirty"]["reason"] == "dirty-worktree", rows
        assert rows["guarded"]["reason"] == "active-write-guard", rows
        assert rows["fixed"]["reason"] == "different-base-protocol", rows
        assert rows["pinned"]["reason"] == "pinned-worktree", rows
        assert rows["conflict"]["reason"] == "patch-conflict", rows
        assert rows["detached"]["reason"] == "detached-head", rows
        assert (worktrees["dirty"] / "product.txt").read_text() == "preserve user edit\n"
        hook(worktrees["custom"], "startup")
        assert (worktrees["custom"] / "AGENTS.md").read_text() == new + suffix + "Branch-specific advice.\n"

        # Simulate an interruption after Git applied the complete change but
        # before Keel recorded the successful receipt.
        git_dir = Path(git(worktrees["clean"], "rev-parse", "--absolute-git-dir"))
        journal = git_dir / "keel-protocol-upgrade.json"
        prepared = json.loads(journal.read_text())
        prepared["phase"] = "applying"
        journal.write_text(json.dumps(prepared))
        recovered = command(worktrees["clean"], "apply")
        assert recovered["state"] == "applied", recovered
        assert json.loads(journal.read_text())["phase"] == "applied"

        rollback = command(worktrees["clean"], "rollback")
        assert rollback["state"] == "rolled-back", rollback
        hook(worktrees["clean"], "resume")
        assert (worktrees["clean"] / "AGENTS.md").read_text() == old + suffix
        assert command(worktrees["clean"], "apply")["state"] == "applied"
        (worktrees["clean"] / "AGENTS.md").write_text(new + suffix + "Later edit.\n")
        command(worktrees["clean"], "rollback", failure="review the applied files")
        assert "Later edit." in (worktrees["clean"] / "AGENTS.md").read_text()
        (worktrees["dirty"] / "product.txt").write_text("product\n")
        hook(worktrees["dirty"], "startup")
        assert (worktrees["dirty"] / "AGENTS.md").read_text() == new + suffix
        command(worktrees["pinned"], "unpin")
        hook(worktrees["pinned"], "startup")
        assert (worktrees["pinned"] / "AGENTS.md").read_text() == new + suffix

    report("reviewed-protocol-upgrade scenario passed.")
    return 0
