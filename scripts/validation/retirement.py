"""Superseding a change preserves the unaccepted contract and its evidence."""
import json
from pathlib import Path
import subprocess
import tempfile

from validation.common import ROOT, report


def validate_superseded_change_scenario() -> int:
    with tempfile.TemporaryDirectory(prefix="keel-superseded-change-") as temp:
        home = Path(temp)
        repo = home / "repo"
        repo.mkdir()
        sibling = home / "sibling"
        cli = ROOT / "bin/keel.js"

        def git(worktree, *args):
            return subprocess.check_output(["git", "-C", worktree, *args], text=True).strip()

        def run(worktree, *args, refused=None):
            result = subprocess.run(["node", cli, *args, "--json"], cwd=worktree, capture_output=True, text=True)
            if refused:
                assert result.returncode and refused in result.stdout + result.stderr, result
                return result
            assert result.returncode == 0, result
            return json.loads(result.stdout)

        git(repo, "init", "-q")
        git(repo, "config", "user.name", "Keel Fixture")
        git(repo, "config", "user.email", "fixture@example.test")
        changes = repo / "openspec" / "changes"
        old = changes / "old-plan"
        replacement = changes / "replacement"
        (old / "evidence").mkdir(parents=True)
        (old / "specs" / "demo").mkdir(parents=True)
        replacement.mkdir()
        formal = repo / "openspec" / "specs" / "demo"
        formal.mkdir(parents=True)
        (formal / "spec.md").write_text("Original formal specification.\n")
        (old / "specs" / "demo" / "spec.md").write_text("Proposed but unaccepted.\n")
        tasks = "# Tasks\n\n- [x] 1.1 Original observation\n- [ ] 1.2 Outstanding acceptance\n"
        (old / "tasks.md").write_text(tasks)
        (old / ".gitignore").write_text("evidence/\n")
        (old / "evidence" / "original.log").write_text("verified observation\n")
        (replacement / "proposal.md").write_text("# Replacement\n")
        git(repo, "add", ".")
        git(repo, "add", "-f", "openspec/changes/old-plan/evidence/original.log")
        git(repo, "commit", "-qm", "old and replacement plans")
        git(repo, "worktree", "add", "-qb", "sibling", sibling)

        def retire(*extra, refused=None):
            return run(repo, "change", "retire", "--change", "old-plan",
                       "--by", "openspec/changes/replacement", "--authority", "maintainer decision from review",
                       "--scope", "old deployment plan", "--reason", "replacement approved",
                       "--evidence", "evidence/original.log establishes only task 1.1", *extra, refused=refused)

        run(repo, "gate", "change-close", "--change", "old-plan", "--action", "archive", refused="incomplete-task")
        preview = retire()
        assert preview["state"] == "preview" and preview["unchecked"] == ["1.2"], preview
        assert old.exists() and not (changes / "archive").exists()
        confirmation = preview["confirm"]
        retire("--confirm", "0" * 64, refused="stale confirmation")

        sibling_tasks = sibling / "openspec" / "changes" / "old-plan" / "tasks.md"
        sibling_tasks.write_text(tasks + "- [ ] 1.3 Divergent checkout\n")
        retire("--confirm", confirmation, refused="divergent copy")
        sibling_tasks.write_text(tasks)

        dependency = replacement / "tasks.md"
        dependency.write_text("# Tasks\n\n- [ ] 1.1 Read openspec/changes/old-plan/tasks.md\n")
        retire("--confirm", confirmation, refused="active dependency")
        dependency.unlink()

        guard = sibling / "keel" / "guard.json"
        guard.parent.mkdir()
        guard.write_text(json.dumps({
            "schema": "keel-write-guard/v1", "change": "old-plan", "task": "1.2",
            "fingerprint": {"algorithm": "sha256", "value": "1" * 64},
            "touch": ["product.txt"], "authority": [{"path": "AGENTS.md", "sha256": "2" * 64}],
        }))
        retire("--confirm", confirmation, refused="active guard")
        guard.unlink()

        done = retire("--confirm", confirmation)
        assert done["state"] == "superseded", done
        archived = repo / done["archive"]
        assert not old.exists() and (archived / "tasks.md").read_text() == tasks
        assert (archived / "evidence" / "original.log").read_text() == "verified observation\n"
        assert (archived / "specs" / "demo" / "spec.md").read_text() == "Proposed but unaccepted.\n"
        assert (formal / "spec.md").read_text() == "Original formal specification.\n"
        assert str((archived / "evidence" / "original.log").relative_to(repo)) in git(repo, "ls-files")
        assert sibling_tasks.read_text() == tasks
        assert run(sibling, "context", "--change", "old-plan")["status"] == "superseded"
        context = run(sibling, "context")
        assert "old-plan" in [item["change"] for item in context["superseded"]], context
        run(sibling, "gate", "task-start", "--change", "old-plan", "--task", "1.2", refused="superseded")
        run(sibling, "guard", "start", "--change", "old-plan", "--task", "1.2", refused="superseded")
        run(sibling, "openspec", "archive", "old-plan", "--yes", "--skip-specs", refused="superseded")
        run(sibling, "openspec", "archive", "--yes", "--skip-specs", "old-plan", refused="superseded")

        # Crash window after the directory rename but before the receipt.
        marker = archived / ".keel-retirement.json"
        marker.unlink()
        receipt = repo / ".git" / "keel-change-retirements" / "old-plan.json"
        saved = json.loads(receipt.read_text())
        receipt.write_text(json.dumps({**saved, "state": "retirement-pending"}))
        assert run(sibling, "context", "--change", "old-plan")["status"] == "retirement-pending"
        assert retire("--confirm", confirmation)["state"] == "superseded"
        assert json.loads(marker.read_text())["unchecked"] == ["1.2"]

        visible = run(sibling, "change", "status")
        assert {row["change"]: row["state"] for row in visible["changes"]}["old-plan"] == "superseded"
        git(repo, "add", "-A")
        git(repo, "commit", "-qm", "record retirement")
        separate = home / "clone"
        subprocess.run(["git", "clone", "-q", "--local", repo, separate], check=True)
        assert run(separate, "context", "--change", "old-plan")["status"] == "superseded"

    report("superseded-change scenario passed.")
    return 0
