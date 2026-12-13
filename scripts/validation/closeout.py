"""Run the public closeout workflow with GitHub responses at the process boundary."""
import base64
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

from validation.common import ROOT, report


def validate_delivery_closeout_scenario():
    with tempfile.TemporaryDirectory(prefix="keel-delivery-closeout-") as temp:
        root = Path(temp)
        repo = root / "repo"
        repo.mkdir()
        retry = root / "retry"
        cli = ROOT / "bin/keel.js"

        def git(*args):
            return subprocess.run(["git", "-C", str(repo), *args], check=True,
                                  capture_output=True, text=True).stdout.strip()

        git("init", "-q", "-b", "main")
        git("config", "user.email", "fixture@example.test")
        git("config", "user.name", "Fixture")
        git("commit", "--allow-empty", "-qm", "candidate")
        candidate = git("rev-parse", "HEAD")
        git("worktree", "add", "-qb", "scratch", str(retry))
        (retry / "unsubmitted.txt").write_text("keep\n")
        (repo / "keel").mkdir()
        (repo / "keel/config.yaml").write_text("branches:\n  keep:\n    - scratch\n")
        git("branch", "leftover")
        spec = repo / "openspec/changes/example"
        spec.mkdir(parents=True)
        (spec / "tasks.md").write_text(
            "## 1. Example\n\n- [ ] 1.1 Build a file\n"
            "  - Covers: F1\n  - Touch: file.txt\n"
            "  - Verify:\n    - Strategy: behavior\n    - M1: Build the file.\n"
            "\n## Invalidates\n\n- None.\n"
        )
        (spec / "design.md").write_text("## Context\n\n- F1 — A file is expected. Basis: fixture.\n")
        git("add", "keel/config.yaml", "openspec")
        git("commit", "-qm", "OpenSpec fixture")
        spec_candidate = git("rev-parse", "HEAD")

        responses = root / "responses.json"
        calls = root / "requests.log"
        gh = root / "gh"
        gh.write_text(f"#!{sys.executable}\n" + """
import json
import os
from pathlib import Path
import signal
import sys
import time
with Path(os.environ["CLOSEOUT_CALLS"]).open("a") as log:
    print(json.dumps(sys.argv[1:]), file=log)
assert sys.argv[1:4] == ["api", "--hostname", "github.com"], sys.argv
source = Path(os.environ["CLOSEOUT_RESPONSES"])
rows = json.loads(source.read_text())
if sys.argv[4:6] == ["--method", "PATCH"]:
    endpoint = sys.argv[6]
    assert sys.argv[7:] == ["--raw-field", "state=closed", "--raw-field", "state_reason=completed"]
    time.sleep(0.1)
    rows[endpoint].update(state="closed", state_reason="completed",
                          closed_at="2026-12-13T14:30:00Z", updated_at="2026-12-13T14:30:00Z")
    source.write_text(json.dumps(rows))
    if rows.get("closeMode") == "interrupt":
        os.kill(os.getppid(), signal.SIGKILL)
        sys.exit(1)
    print(json.dumps(rows[endpoint]))
else:
    print(json.dumps(rows[sys.argv[4]]))
""")
        gh.chmod(0o755)
        env = {**os.environ, "PATH": f"{root}{os.pathsep}{os.environ['PATH']}",
               "CLOSEOUT_RESPONSES": str(responses), "CLOSEOUT_CALLS": str(calls)}

        def run(*args, cwd=repo, failure=None):
            result = subprocess.run(["node", str(cli), *args, "--json"], cwd=cwd,
                                    env=env, capture_output=True, text=True)
            if failure:
                assert result.returncode and failure in result.stderr, result
                return None
            assert result.returncode == 0, result
            return json.loads(result.stdout)

        def closeout(*args, **options):
            return run("workflow", "closeout", *args, **options)

        def goal(name, *args, goal_id="delivery"):
            return run("workflow", "goal", name, "--id", goal_id, *args)

        def issue(repository, number, state, updated="2026-12-13T12:30:00Z"):
            return {"html_url": f"https://github.com/{repository}/issues/{number}",
                    "state": state, "updated_at": updated, "closed_at": updated if state == "closed" else None,
                    "state_reason": "completed" if state == "closed" else None}

        primary = "maint/keel"
        second = "other/dependency"
        destination = f"repos/{primary}/issues/9"
        dependency = f"repos/{second}/issues/11"
        commit = "a" * 40
        tip = "b" * 40
        api = {
            destination: issue(primary, 9, "open"),
            dependency: issue(second, 11, "closed"),
        }

        def pr(repository, number, head):
            return {"html_url": f"https://github.com/{repository}/pull/{number}",
                    "base": {"ref": "main", "repo": {"full_name": repository}}, "head": {"sha": head},
                    "merged": True, "merge_commit_sha": commit}

        for repository, number, head in ((primary, 10, candidate), (second, 12, "c" * 40)):
            api[f"repos/{repository}/pulls/{number}"] = pr(repository, number, head)
            api[f"repos/{repository}/git/ref/heads/main"] = {
                "ref": "refs/heads/main", "object": {"type": "commit", "sha": tip}}
            api[f"repos/{repository}/compare/{commit}...{tip}?per_page=1"] = {
                "base_commit": {"sha": commit}, "merge_base_commit": {"sha": commit}, "status": "ahead"}

        def publish():
            responses.write_text(json.dumps(api))

        publish()
        goal("start", "--title", "Delivery", "--owner", "maint", "--acceptor", "qa",
             "--criteria", "Signed acceptance")
        goal("attempt", "--record", "original")
        goal("attempt", "--record", "wrong")
        goal("observe", "--record", "wrong", "--phase", "received", "--evidence", "wrong-result")
        manifest = root / "package.json"
        package = {
            "issue": f"{primary}#9", "task": "1.1", "candidate": candidate,
            "prs": [{"pr": f"{primary}#10", "head": candidate, "target": "main"},
                    {"pr": f"{second}#12", "head": "c" * 40, "target": "main"}],
            "related": [{"issue": f"{second}#11", "state": "closed"}],
            "change": None, "goal": "delivery", "attempt": "original",
            "owner": "maint", "trigger": "Verify acceptance and remote target",
            "refs": ["refs/heads/leftover", "refs/heads/scratch"],
        }
        manifest.write_text(json.dumps(package))
        tracked = closeout("track", "--file", str(manifest))
        assert closeout("track", "--file", str(manifest), cwd=retry) == tracked
        package_id = tracked["id"]
        assert run("context")["deliveryCloseout"]["count"] == 1
        assert not calls.exists(), "context must be offline"
        journal = repo / ".git/keel-chat/delivery-closeout.json"
        before = journal.read_bytes()

        def check(*args, **kwargs):
            return closeout("check", "--id", package_id, *args, **kwargs)

        def row():
            return check()["reports"][0]

        cross_repo_pr = f"repos/{second}/pulls/12"
        comparison = f"repos/{second}/compare/{commit}...{tip}?per_page=1"
        api[cross_repo_pr]["merged"] = False
        publish()
        partial = check("--dry-run", cwd=retry)
        assert partial["reports"][0]["status"] == "blocked", partial
        assert any(risk["reason"].endswith(":unmerged") for risk in partial["alerts"]), partial
        assert journal.read_bytes() == before

        api[cross_repo_pr]["merged"] = True
        api[cross_repo_pr]["head"]["sha"] = "d" * 40
        publish()
        assert row()["evidence"]["prs"][1]["state"] == "candidate-mismatch"
        api[cross_repo_pr]["head"]["sha"] = "c" * 40
        api[comparison]["status"] = "diverged"
        publish()
        assert row()["evidence"]["prs"][1]["state"] == "missing-from-target"
        api[comparison]["status"] = "ahead"
        api[dependency] = issue(second, 11, "open")
        publish()
        assert row()["status"] == "blocked"
        api[dependency] = issue(second, 11, "closed")
        publish()
        pending = row()
        assert pending["status"] == "awaiting-acceptance", pending
        assert row()["evidence"]["goal"]["receipt"] == "unknown"
        goal("observe", "--record", "original", "--phase", "received", "--evidence", "original-result")
        assert row()["status"] == "awaiting-acceptance"
        approval = row()["acceptanceReference"]
        goal("evidence", "--evidence", approval)
        goal("accept", "--actor", "qa", "--evidence", approval)
        current = check()
        delivered = current["reports"][0]
        assert delivered["status"] == "delivered" and delivered["eligibleForClosePreview"], current
        assert current["metrics"]["remaining"] == 1 and current["metrics"]["remainingResources"] == 2
        assert delivered["evidence"]["resources"][1]["state"] == "retained"
        assert delivered["evidence"]["resources"][1]["worktrees"][0]["dirty"]

        alert = next(risk for risk in current["alerts"] if risk["reason"] == "issue-open-after-delivery")
        for _ in range(3):
            recovered = closeout("recover", "--id", package_id, "--ack", alert["id"], cwd=retry)
            assert alert["id"] not in [risk["id"] for risk in recovered["alerts"]]
            assert recovered["metrics"]["suppressedReminders"] == 1

        api[destination] = issue(primary, 9, "closed")
        publish()
        closeout("recover", "--id", package_id)
        api.pop(destination)
        publish()
        assert row()["status"] == "blocked" and row()["evidence"]["issue"]["state"] == "unknown"
        closeout("recover", "--id", package_id)
        api[destination] = issue(primary, 9, "open", "2026-12-13T13:30:00Z")
        publish()
        assert any(risk["reason"] == "issue-reopened" for risk in row()["risks"])
        assert not row()["eligibleForClosePreview"]
        for decision in ("deferred", "duplicate", "superseded"):
            closeout("disposition", "--id", package_id, "--state", decision, "--reference", "owner decision")
            assert row()["status"] == decision and not row()["eligibleForClosePreview"]

        package["change"] = "example"
        package["candidate"] = spec_candidate
        package["prs"][0]["head"] = spec_candidate
        api[f"repos/{primary}/pulls/10"]["head"]["sha"] = spec_candidate
        publish()
        manifest.write_text(json.dumps(package))
        revised = closeout("track", "--file", str(manifest))
        status = closeout("check", "--id", revised["id"])["reports"][0]
        assert status["evidence"]["openspec"]["state"] == "gates-incomplete", status
        assert status["acceptanceReference"] != approval and not status["eligibleForClosePreview"]
        (spec / "tasks.md").write_text((spec / "tasks.md").read_text().replace("[ ]", "[x]"))
        status = closeout("check", "--id", revised["id"])["reports"][0]
        assert status["evidence"]["openspec"]["state"] == "candidate-evidence-changed", status
        api[destination] = issue(primary, 9, "closed")
        publish()
        unsafe = closeout("check", "--id", revised["id"])
        assert unsafe["metrics"]["closedWithoutVerifiedEvidence"] == 1, unsafe
        (spec / "tasks.md").write_text(
            (spec / "tasks.md").read_text().replace("[x]", "[ ]").replace(
                "\n## Invalidates", "\n## Expectation Coverage\n\n- E1: Fixture behavior. Covered by: 1.1\n\n## Invalidates"
            )
        )
        (spec / ".openspec.yaml").write_text("schema: spec-driven\nskip_specs: true\n")
        started = run("gate", "task-start", "--change", "example", "--task", "1.1", "--no-guard", "--record")
        assert started["status"] == "pass", started
        (repo / "file.txt").write_text("ready\n")
        task_text = (spec / "tasks.md").read_text().replace("- M1: pending", "- M1: Fixture file contains ready.").replace(
            "- Status: pending", "- Status: pass").replace(
            "- Acceptance check: pending", "- Acceptance check: Observed ready.").replace(
            "- Scope check: pending", "- Scope check: Fixture file only.").replace(
            "- Findings: pending", "- Findings: Resolved here: M1").replace("[ ]", "[x]")
        (spec / "tasks.md").write_text(task_text)
        git("add", "openspec", "file.txt")
        git("commit", "-qm", "Complete the OpenSpec candidate")
        package["candidate"] = git("rev-parse", "HEAD")
        package["prs"][0]["head"] = package["candidate"]
        api[f"repos/{primary}/pulls/10"]["head"]["sha"] = package["candidate"]
        publish()
        manifest.write_text(json.dumps(package))
        verified = closeout("track", "--file", str(manifest))
        status = closeout("check", "--id", verified["id"])["reports"][0]
        assert status["evidence"]["openspec"]["state"] == "verified", status
        lock = Path(str(journal) + ".lock")
        lock.mkdir()
        assert check()["busy"] and run("context")["deliveryCloseout"]["busy"]
        closeout("recover", "--id", package_id, failure="busy or interrupted")
        lock.rmdir()
        assert (retry / "unsubmitted.txt").read_text() == "keep\n"
        assert all(len(json.loads(line)) == 4 for line in calls.read_text().splitlines())

        # Close against the target repository's current checked-in policy.
        # This never invokes live GitHub. The test gh records every PATCH.
        policy = f"repos/{primary}/contents/keel/config.yaml?ref={tip}"
        api[f"repos/{primary}"] = {"full_name": primary, "default_branch": "main"}

        def set_policy(owner_scope, sha="e" * 40):
            content = f"authorize:\n  - {owner_scope}\n".encode()
            api[policy] = {"path": "keel/config.yaml", "type": "file", "encoding": "base64",
                           "sha": sha, "content": base64.b64encode(content).decode()}
            publish()

        def accepted_delivery(number):
            endpoint = f"repos/{primary}/issues/{number}"
            api[endpoint] = issue(primary, number, "open")
            publish()
            new_package = {**package, "issue": f"{primary}#{number}", "change": None, "goal": f"delivery-{number}"}
            manifest.write_text(json.dumps(new_package))
            registered = closeout("track", "--file", str(manifest))
            goal_id = new_package["goal"]
            goal("start", "--title", "Delivery", "--owner", "maint", "--acceptor", "qa",
                 "--criteria", "Signed acceptance", goal_id=goal_id)
            goal("attempt", "--record", "original", goal_id=goal_id)
            goal("observe", "--record", "original", "--phase", "received", "--evidence", "result", goal_id=goal_id)
            accept_ref = "closeout:" + registered["id"]
            goal("evidence", "--evidence", accept_ref, goal_id=goal_id)
            goal("accept", "--actor", "qa", "--evidence", accept_ref, goal_id=goal_id)
            return registered["id"], endpoint

        def patches():
            return [row for row in map(json.loads, calls.read_text().splitlines()) if "--method" in row]

        close_id, close_endpoint = accepted_delivery(90)

        def close(*args, **kwargs):
            return closeout("close", "--id", close_id, *args, **kwargs)

        assert close()["decision"] == "refused"
        set_policy(f"issue-close:{second}")
        assert close()["decision"] == "refused"
        set_policy(f"issue-close:{primary}@other")
        assert close()["decision"] == "refused"
        set_policy(f"issue-close:{primary}")
        assert closeout("close", "--id", revised["id"])["decision"] == "refused"
        preview = close()
        assert preview["decision"] == "preview" and len(preview["confirm"]) == 64
        assert close("--dry-run")["confirm"] == preview["confirm"]
        assert patches() == [], "no preview may write to the tracker"
        set_policy(f"issue-close:{primary}", "f" * 40)
        close("--confirm", preview["confirm"], failure="confirmation is stale")
        preview = close()
        api[close_endpoint]["updated_at"] = "2026-12-13T13:45:00Z"
        publish()
        close("--confirm", preview["confirm"], failure="confirmation is stale")
        preview = close()

        command = ["node", str(cli), "workflow", "closeout", "close", "--id", close_id,
                   "--confirm", preview["confirm"], "--json"]
        with ThreadPoolExecutor(max_workers=2) as pool:
            attempts = list(pool.map(lambda _: subprocess.run(command, cwd=repo, env=env,
                                capture_output=True, text=True), range(2)))
        assert sum(result.returncode == 0 for result in attempts) == 1, attempts
        success = json.loads(next(result.stdout for result in attempts if result.returncode == 0))
        assert success["decision"] == "closed" and success["readback"]["state"] == "closed", success
        assert len(patches()) == 1

        api = json.loads(responses.read_text())
        api[close_endpoint] = {**issue(primary, 90, "open", "2026-12-13T15:00:00Z"), "state_reason": "reopened"}
        publish()
        assert close()["decision"] == "refused"
        assert closeout("check", "--id", close_id)["reports"][0]["status"] == "blocked"

        close_id, _ = accepted_delivery(91)
        preview = close()
        api["closeMode"] = "interrupt"
        publish()
        killed = subprocess.run(command[:6] + [close_id, "--confirm", preview["confirm"], "--json"],
                                cwd=repo, env=env, capture_output=True, text=True)
        assert killed.returncode == -9, killed
        assert lock.is_dir()
        for _ in range(3):
            resumed = closeout("check", "--id", close_id)
            assert resumed["busy"] and resumed["reports"][0]["close"]["state"] == "pending", resumed
            assert resumed["reports"][0]["evidence"]["issue"]["state"] == "closed", resumed
        assert len(patches()) == 2
        lock.rmdir()
        assert close()["decision"] == "refused"
        assert len(patches()) == 2

    report("delivery-closeout scenario passed.")
    return 0
