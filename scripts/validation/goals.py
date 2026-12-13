"""Exercise the public workflow goal CLI with a controlled wall clock."""
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import subprocess
import tempfile

from validation.common import ROOT, report


def validate_delivery_goals_scenario() -> int:
    with tempfile.TemporaryDirectory(prefix="keel-delivery-goals-") as temp:
        root = Path(temp)
        repo = root / "repo"
        repo.mkdir()
        worktree = root / "retry"
        alternate = root / "alternate"
        alternate.mkdir()
        cli = ROOT / "bin/keel.js"
        clock = root / "clock.js"
        clock.write_text("Date.now = () => Number(process.env.KEEL_GOAL_FIXTURE_TIME);\n")
        base = int(datetime(2026, 12, 13, tzinfo=timezone.utc).timestamp()) * 1000

        def git(directory, *args):
            return subprocess.run(["git", "-C", str(directory), *args], check=True,
                                  capture_output=True, text=True).stdout

        def run(directory, minutes, *args, contextual=False, failure=None):
            env = {**os.environ, "NODE_OPTIONS": "--require " + str(clock),
                   "KEEL_GOAL_FIXTURE_TIME": str(base + minutes * 60000)}
            prefix = ["context"] if contextual else ["workflow", "goal"]
            result = subprocess.run(["node", str(cli), *prefix, *args, "--json"],
                                    cwd=directory, env=env, capture_output=True, text=True)
            if failure:
                assert result.returncode and failure in result.stderr, result
                return None
            assert result.returncode == 0, result
            return json.loads(result.stdout)

        for directory in (repo, alternate):
            git(directory, "init", "-q")
            git(directory, "-c", "user.email=goal@example.test", "-c", "user.name=Fixture",
                "commit", "--allow-empty", "-qm", "base")
        git(repo, "worktree", "add", "-qb", "retry", str(worktree))

        def start(directory, goal, *extra):
            return run(directory, 0, "start", "--id", goal, "--title", "New release",
                       "--owner", "maint", "--acceptor", "owner", "--criteria", "run acceptance.sh",
                       "--deadline", "2026-12-13T01:00:00Z", "--estimate-minutes", "45", *extra)

        start(repo, "release")
        start(repo, "early")
        run(repo, 1, "attempt", "--id", "release", "--record", "release.a1")
        failure = ("observe", "--id", "release", "--record", "release.a1",
                   "--phase", "failed", "--evidence", "run/first")
        run(repo, 5, *failure)
        alerts = run(worktree, 5, "alerts", "--id", "release")["alerts"]
        assert len(alerts) == 1 and alerts[0]["kind"] == "first-failure", alerts
        run(worktree, 6, *failure)
        assert run(worktree, 6, "alerts", "--id", "release")["alerts"][0]["id"] == alerts[0]["id"]
        run(worktree, 6, "ack", "--id", "release", "--alert", alerts[0]["id"])
        run(worktree, 7, "ack", "--id", "release", "--alert", alerts[0]["id"])
        assert run(repo, 29, "alerts")["alerts"] == []

        # The retry is an AGY role in a separate checkout. Use an isolated,
        # persisted native receipt so the production result reader is exercised.
        result = subprocess.run(["node", str(cli), "role", "--set", "retry"], cwd=worktree,
                                check=True, capture_output=True, text=True)
        assert "retry" in result.stdout
        receipt = repo / ".git" / "keel-chat" / "agy-roles" / "retry.json"
        receipt.parent.mkdir(parents=True)
        entry = {"state": "managed", "role": "retry", "worktree": str(worktree),
                 "sessionId": "fixture", "deliveries": {}}
        receipt.write_text(json.dumps(entry))
        run(worktree, 25, "attempt", "--id", "release", "--record", "release.a2", "--role", "retry")
        current = run(repo, 30, "show", "--id", "release")
        assert current["startedAt"] == base and current["elapsedMs"] == 1800000, current
        assert current["retries"] == 1 and current["intervals"][0]["unattributedMs"] == 1200000, current
        assert current["alerts"][0]["kind"] == "missing-receipt", current
        assert run(repo, 30, contextual=True)["goalAlerts"]["count"] == 2
        run(repo, 31, "observe", "--id", "release", "--record", "release.a2")
        assert run(repo, 31, "alerts", "--id", "release")["alerts"]
        entry["deliveries"]["release.a2"] = {"record": "release.a2", "expectResult": True,
                                             "state": "delivered", "sessionId": "fixture", "result": "built"}
        receipt.write_text(json.dumps(entry))
        assert run(repo, 32, "alerts", "--id", "release")["alerts"][0]["kind"] == "missing-receipt"
        assert run(repo, 32, "alerts", "--id", "release", "--refresh")["alerts"] == []
        observed = run(repo, 32, "show", "--id", "release")
        assert [e["phase"] for e in observed["attempts"][1]["events"]] == ["delivered", "completed", "received"]
        assert observed["alerts"] == [] and observed["acceptance"] is None, observed
        run(repo, 40, "accept", "--id", "release", "--actor", "owner", "--evidence", "signed",
            failure="registered project evidence")
        run(repo, 41, "evidence", "--id", "early", "--evidence", "qa/early")
        run(repo, 42, "accept", "--id", "early", "--actor", "owner", "--evidence", "qa/early")
        overdue = run(repo, 60, "alerts")["alerts"]
        assert [(a["goal"], a["kind"]) for a in overdue] == [("release", "overdue")], overdue
        run(worktree, 61, "extend", "--id", "release", "--deadline", "2026-12-13T01:30:00Z",
            "--reason", "wait for independent sign-off")
        run(repo, 62, "ack", "--id", "release", "--alert", overdue[0]["id"], failure="no longer due")
        assert run(repo, 63, "alerts")["alerts"] == []
        run(repo, 68, "evidence", "--id", "release", "--evidence", "qa/acceptance")
        run(repo, 69, "accept", "--id", "release", "--actor", "maint", "--evidence", "qa/acceptance",
            failure="named acceptor")
        run(repo, 70, "accept", "--id", "release", "--actor", "owner", "--evidence", "qa/acceptance")
        current = run(worktree, 100, "show", "--id", "release")
        assert current["elapsedMs"] == 70 * 60000 and len(current["deadlines"]) == 2, current
        assert current["firstPassAccepted"] is False and current["alerts"] == [], current

        (alternate / "keel").mkdir()
        (alternate / "keel" / "delivery-goals.json").write_text('{"receiptThreshold": 0.75}\n')
        start(alternate, "release")
        assert run(alternate, 44, "alerts")["alerts"] == []
        assert run(alternate, 45, "alerts")["alerts"][0]["kind"] == "missing-receipt"
        run(repo, 0, "start", "--id", "count-only", "--title", "No due date", "--owner", "maint",
            "--acceptor", "owner", "--criteria", "independent test")
        assert run(repo, 100, "show", "--id", "count-only")["alerts"] == []

    report("delivery-goals scenario passed.")
    return 0
