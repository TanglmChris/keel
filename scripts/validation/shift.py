"""Keel validation: shift (split from validate_plugin.py, #409)."""
from __future__ import annotations

import contextlib
import json
import plistlib
import gzip
import hashlib
import os
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import threading
import time
import ast
import atexit
import signal
from datetime import datetime, timedelta, timezone
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from validation.common import (
    archived_guard,
    BOOTSTRAP_BLOCK_BYTE_BUDGET,
    ROOT,
    extract_managed_block,
    chat_environment,
    chat_json,
    chat_log,
    chat_logs_snapshot,
    chat_records_with,
    chat_scratch_group,
    chat_session_start,
    chat_wake_scratch,
    chat_worktree,
    host_project_name,
    mailbox_common_dir,
    mailbox_repository,
    report,
    run_keel,
    run_session_start_hook,
    session_start_context,
    shift_scratch,
    snapshot_files,
    task_capsule_compact_fixture,
    task_contract_fixture,
    write_authorize_config,
    write_text,
)
from validation import registry


def validate_launchd_stable_node_scenario() -> int:
    """Issue #387: a launchd job must name a node that outlives `brew upgrade`.

    `keel tick task` printed `process.execPath`, Homebrew's versioned Cellar
    path, which is gone after an upgrade; launchd then fails silently every
    interval. The jobs now name the `node` on PATH that is the same binary (the
    symlink the package manager keeps current), leave plugin cache directories
    out of PATH, and `keel --doctor` reports a job whose node no longer exists.
    """
    label = "launchd-stable-node:"
    with tempfile.TemporaryDirectory(prefix="keel-launchd-387-") as raw:
        base = Path(raw)
        rtl, cx, env, _ = chat_wake_scratch(base)
        real = os.path.realpath(shutil.which("node") or "node")
        versioned = base / "cellar" / "node" / "9.9.9" / "bin"
        versioned.mkdir(parents=True)
        (versioned / "node").symlink_to(real)
        stable = base / "bin"
        stable.mkdir()
        (stable / "node").symlink_to(versioned / "node")
        cache = base / "home" / ".claude" / "plugins" / "cache" / "keel-marketplace" / "keel" / "5.149.0" / "bin"
        cache.mkdir(parents=True)
        path = os.pathsep.join([str(cache), str(stable), os.environ.get("PATH", "")])
        env = {**env, "PATH": path}
        write_text(rtl / "openspec/specs/.keep", "")
        write_authorize_config(rtl, "patrol:\n  role: rtl\n  every: 60m\n  runner: tick\n")
        subprocess.run(["git", "add", "-A"], cwd=rtl, check=True, capture_output=True)
        subprocess.run(["git", "commit", "-q", "-m", "tick"], cwd=rtl, check=True, capture_output=True)

        def keel(cwd: Path, *args: str) -> subprocess.CompletedProcess[str]:
            return subprocess.run([str(stable / "node"), str(ROOT / "bin" / "keel.js"), *args], cwd=cwd, env=env,
                                  text=True, capture_output=True, check=False)

        def program(plist: str) -> str:
            return (re.search(r"<key>ProgramArguments</key>\s*<array>\s*<string>(.*?)</string>", plist, re.S) or [None, ""])[1]

        def path_of(plist: str) -> str:
            return (re.search(r"<key>PATH</key>\s*<string>(.*?)</string>", plist, re.S) or [None, ""])[1]

        task = keel(rtl, "tick", "task")
        if task.returncode != 0:
            report(f"{label} keel tick task failed: {task.stderr!r}")
            return 1
        if program(task.stdout) != str(stable / "node"):
            report(f"{label} the tick job names the versioned node: {program(task.stdout)!r}, not {str(stable / 'node')!r}")
            return 1
        if str(stable) not in path_of(task.stdout).split(os.pathsep) or "plugins/cache" in path_of(task.stdout):
            report(f"{label} the tick job's PATH is not the stable directories without the plugin cache: {path_of(task.stdout)!r}")
            return 1

        (base / "agents").mkdir(exist_ok=True)
        gone = base / "Cellar" / "node" / "0.0.0" / "bin" / "node"
        broken = base / "agents" / "dev.keel.tick.x.plist"
        broken.write_text(task.stdout[task.stdout.index("<?xml"):task.stdout.index("</plist>") + 8].replace(str(stable / "node"), str(gone)), encoding="utf-8")
        problem = keel(rtl, "--doctor")
        line = next((l for l in problem.stdout.splitlines() if l.startswith("launchd: problem")), "")
        for needle in ("dev.keel.tick.x.plist", str(gone), "keel tick task"):
            if needle not in line:
                report(f"{label} doctor does not name {needle!r} for a job whose node is gone: {problem.stdout!r}")
                return 1
        broken.write_text(broken.read_text(encoding="utf-8").replace(str(gone), str(stable / "node")), encoding="utf-8")
        fine = keel(rtl, "--doctor")
        if "launchd: ok" not in fine.stdout or "launchd: problem" in fine.stdout:
            report(f"{label} doctor does not report ok once the node exists: {fine.stdout!r}")
            return 1
    if "launchd-stable-node" not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} scenario is not registered.")
        return 1
    report("launchd-stable-node scenario passed.")
    return 0


def validate_tick_task_names_main_checkout_scenario() -> int:
    """The generated tick job outlives a temporary checkout."""
    label = "tick-task-names-main-checkout:"
    with tempfile.TemporaryDirectory(prefix="keel-tick-job-") as raw:
        repo, other, env = chat_scratch_group(Path(raw))
        job = json.loads(run_keel(other, "tick", "task", "--json", env=env).stdout)
        main = str(repo.resolve())
        plist = plistlib.loads(job["plist"].encode())
        if job["repo"] != main or not job["stable"] or plist["ProgramArguments"][-2:] != ["--repo", main]:
            report(f"{label} job does not select the main checkout: {job!r}")
            return 1
        if plist["WorkingDirectory"] != "/" or Path(job["target"]).exists():
            report(f"{label} printing a stable job should not provision it: {job!r}")
            return 1
    report("tick-task-names-main-checkout scenario passed.")
    return 0


def validate_launchd_doctor_names_job_directories_scenario() -> int:
    """Issue #503: `keel --doctor` checks where a job runs, not only its node.

    A tick job names `--repo` and `WorkingDirectory`; when that directory is
    gone, or is a worktree Keel creates and prunes, launchd keeps firing and the
    job fails with no trace but `tick.err`, while doctor said `launchd: ok`
    because it read only the first program argument.
    """
    label = "launchd-doctor-names-job-directories:"
    with tempfile.TemporaryDirectory(prefix="keel-launchd-503-") as raw:
        base = Path(raw)
        rtl, cx, env, _ = chat_wake_scratch(base)
        write_text(rtl / "openspec/specs/.keep", "")
        write_authorize_config(rtl, "patrol:\n  role: rtl\n  every: 60m\n  runner: tick\n")
        for args in (["add", "-A"], ["commit", "-q", "-m", "patrol"]):
            subprocess.run(["git", *args], cwd=rtl, check=True, capture_output=True)
        main = os.path.realpath(rtl)
        worktree = chat_worktree(rtl, rtl / ".claude" / "worktrees" / "wa")
        printed = run_keel(rtl, "tick", "task", env=env)
        if printed.returncode != 0:
            report(f"{label} keel tick task failed: {printed.stderr!r}")
            return 1
        if "<?xml" not in printed.stdout:
            report(f"{label} keel tick task printed no plist: {printed.stdout!r}")
            return 1
        plist = printed.stdout[printed.stdout.index("<?xml"):printed.stdout.index("</plist>") + 8]
        agents = base / "agents"
        agents.mkdir(exist_ok=True)
        job = agents / "dev.keel.tick.x.plist"

        def runs_in(directory: str) -> str:
            text = re.sub(r"(<string>--repo</string>\s*<string>).*?(</string>)", lambda m: m.group(1) + directory + m.group(2), plist, flags=re.S)
            return re.sub(r"(<key>WorkingDirectory</key>\s*<string>).*?(</string>)", lambda m: m.group(1) + directory + m.group(2), text, flags=re.S)

        def doctor() -> tuple[int, str]:
            ran = run_keel(rtl, "--doctor", env=env)
            return ran.returncode, next((line for line in ran.stdout.splitlines() if line.startswith("launchd:")), "")

        job.write_text(runs_in(main), encoding="utf-8")
        baseline_status, baseline = doctor()
        if not baseline.startswith("launchd: ok"):
            report(f"{label} a job naming the main checkout is not reported ok: {baseline!r}")
            return 1

        gone = base / "gone-checkout"
        job.write_text(runs_in(str(gone)), encoding="utf-8")
        status, line = doctor()
        if not line.startswith("launchd: problem"):
            report(f"{label} a job running in a removed directory is not reported as a problem: {line!r}")
            return 1
        for needle in ("dev.keel.tick.x.plist", str(gone), "keel tick task"):
            if needle not in line:
                report(f"{label} the problem line for a removed directory does not name {needle!r}: {line!r}")
                return 1
        if status != baseline_status:
            report(f"{label} a removed directory changed doctor's exit status from {baseline_status} to {status}.")
            return 1

        job.write_text(runs_in(os.path.realpath(worktree)), encoding="utf-8")
        status, line = doctor()
        if not line.startswith("launchd: problem"):
            report(f"{label} a job running in a worktree under .claude/worktrees is not reported as a problem: {line!r}")
            return 1
        for needle in ("dev.keel.tick.x.plist", os.path.realpath(worktree), "keel tick task"):
            if needle not in line:
                report(f"{label} the problem line for a regenerated worktree does not name {needle!r}: {line!r}")
                return 1
        if status != baseline_status:
            report(f"{label} a regenerated worktree changed doctor's exit status from {baseline_status} to {status}.")
            return 1

        # A job with neither key is judged by its node alone.
        legacy = plistlib.loads(plist.encode())
        legacy.pop("WorkingDirectory")
        legacy["ProgramArguments"] = legacy["ProgramArguments"][:2]
        job.write_bytes(plistlib.dumps(legacy))
        _, line = doctor()
        if not line.startswith("launchd: ok"):
            report(f"{label} a job with no directory is not reported ok: {line!r}")
            return 1
        retired = agents / "dev.keel.chat-wake.legacy.plist"
        retired.write_bytes(plistlib.dumps(legacy))
        status, line = doctor()
        if retired.name not in line or "retired chat job" not in line:
            report(f"{label} doctor did not identify the retired job: {line!r}")
            return 1
        if status != baseline_status:
            report(f"{label} a retired job changed doctor's exit status to {status}.")
            return 1
        if retired.read_bytes() != plistlib.dumps(legacy):
            report(f"{label} doctor altered the retired job.")
            return 1
    if "launchd-doctor-names-job-directories" not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} scenario is not registered.")
        return 1
    report("launchd-doctor-names-job-directories scenario passed.")
    return 0


def tick_heartbeat_scratch(base: Path) -> tuple[Path, dict, dict[str, Path], Path]:
    """Start with a heartbeat created by a declared branch synchronization tick."""
    repo, worktree, env = chat_scratch_group(base)
    declare = "sync:\n  lock: true\n"
    write_authorize_config(repo, declare)
    write_authorize_config(worktree, declare)
    wt = {"dev-a": worktree}
    state = mailbox_common_dir(repo) / "keel-chat" / "tick" / "state.json"
    write_text(state, json.dumps({"patrols": {"legacy": {"last_run": "historical"}}}))
    ran = run_keel(worktree, "tick", "--repo", str(repo), env=env)
    if ran.returncode != 0:
        raise RuntimeError(f"keel tick failed: {ran.stderr!r}")
    return repo, env, wt, state


def doctor_tick_lines(wt: dict[str, Path], env: dict) -> list[str]:
    doctor = run_keel(wt["dev-a"], "--doctor", str(wt["dev-a"]), env=env)
    return [line for line in doctor.stdout.splitlines() if line.startswith("tick:")]


def set_last_tick(state: Path, value: str | None) -> None:
    saved = json.loads(state.read_text(encoding="utf-8"))
    if value is None:
        saved.pop("last_tick", None)
    else:
        saved["last_tick"] = value
    state.write_text(json.dumps(saved), encoding="utf-8")


def ago(**delta: float) -> str:
    return (datetime.now().astimezone() - timedelta(**delta)).isoformat(timespec="seconds")


def validate_tick_writes_heartbeat_scenario() -> int:
    """Every tick updates the heartbeat and preserves historical patrol state."""
    label = "tick-writes-heartbeat:"
    with tempfile.TemporaryDirectory(prefix="keel-tick-heartbeat-") as raw:
        try:
            repo, env, wt, state = tick_heartbeat_scratch(Path(raw))
        except RuntimeError as error:
            report(f"{label} {error}")
            return 1
        first = json.loads(state.read_text(encoding="utf-8"))
        if "last_tick" not in first:
            report(f"{label} a tick left no last_tick in {sorted(first)!r}")
            return 1
        time.sleep(1.1)
        second_run = run_keel(wt["dev-a"], "tick", "--repo", str(repo), "--json", env=env)
        second = json.loads(state.read_text(encoding="utf-8"))
        if second_run.returncode or json.loads(second_run.stdout) != {"sync": []}:
            report(f"{label} a tick without branch locks produced unexpected work: {second_run.stdout!r}")
            return 1
        if not second.get("last_tick", "") > first["last_tick"]:
            report(f"{label} a tick without a branch lock did not move last_tick: {first['last_tick']!r} then {second.get('last_tick')!r}")
            return 1
        for key in ("patrols", "patrol"):
            if first.get(key) != second.get(key):
                report(f"{label} the heartbeat changed the patrol's own record {key!r}: {first.get(key)!r} then {second.get(key)!r}")
                return 1
    if label.rstrip(":") not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} the scenario registry does not include it.")
        return 1
    report(f"{label.rstrip(':')} scenario passed.")
    return 0


def validate_retired_host_resources_scenario() -> int:
    """Verify obsolete telemetry configuration cannot read host resources."""
    label = "retired-host-resources:"
    with tempfile.TemporaryDirectory(prefix="keel-retired-telemetry-") as raw:
        base = Path(raw)
        repo, _, env = chat_scratch_group(base)
        quota = base / "quota.txt"
        trace = base / "reads.txt"
        hook = base / "observe.cjs"
        write_text(quota, "95\n")
        write_authorize_config(repo, "patrol:\n  - role: rtl\n    every: 1m\n    runner: tick\n"
                                    f"    disk_min_gb: 50\n    quota_file: {quota}\n")
        write_text(hook, """
const fs = require("node:fs");
const log = (operation) => fs.appendFileSync(process.env.KEEL_TEST_READS, operation + "\\n");
for (const operation of ["statfsSync", "statSync", "readFileSync"]) {
  const original = fs[operation];
  fs[operation] = function (name, ...args) {
    if (operation === "statfsSync" || String(name) === process.env.KEEL_TEST_QUOTA) log(operation);
    return original.call(this, name, ...args);
  };
}
""".lstrip())
        env = {**env, "NODE_OPTIONS": f"--require={hook}",
               "KEEL_TEST_QUOTA": str(quota), "KEEL_TEST_READS": str(trace)}
        tick = run_keel(repo, "tick", "--json", env=env)
        if tick.returncode:
            report(f"{label} tick failed: {tick.stderr}")
            return 1
        if json.loads(tick.stdout) != {"sync": []}:
            report(f"{label} tick reported unexpected work: {tick.stdout}")
            return 1
        patrol = run_keel(repo, "patrol", env=env)
        if patrol.returncode != 2:
            report(f"{label} patrol did not exit 2: {patrol.returncode}")
            return 1
        if "retired" not in patrol.stderr:
            report(f"{label} patrol omitted retirement: {patrol.stderr}")
            return 1
        if trace.exists():
            report(f"{label} retired feature read telemetry: {trace.read_text()}")
            return 1
        if quota.read_text() != "95\n":
            report(f"{label} quota fixture changed")
            return 1
    report("retired-host-resources scenario passed.")
    return 0


def validate_doctor_reports_silent_tick_scenario() -> int:
    """Issue #510 D2-D4, D6: `keel --doctor` reads the heartbeat and names a tick that stopped.

    The 2026-11-08 outage left the jobs' plists in place and unloaded; doctor
    said ok for 23 hours because it never asked whether the tick ran.
    """
    label = "doctor-reports-silent-tick:"
    with tempfile.TemporaryDirectory(prefix="keel-tick-doctor-") as raw:
        try:
            _repo, env, wt, state = tick_heartbeat_scratch(Path(raw))
        except RuntimeError as error:
            report(f"{label} {error}")
            return 1
        stale = ago(hours=2)
        set_last_tick(state, stale)
        lines = doctor_tick_lines(wt, env)
        if len(lines) != 1:
            report(f"{label} a two-hour-old last_tick gives {len(lines)} tick lines, not one: {lines!r}")
            return 1
        for needle in ("tick: problem", stale, "keel tick task"):
            if needle not in lines[0]:
                report(f"{label} the stale line does not say {needle!r}: {lines[0]!r}")
                return 1
        fresh = ago(minutes=1)
        set_last_tick(state, fresh)
        lines = doctor_tick_lines(wt, env)
        if len(lines) != 1:
            report(f"{label} a one-minute-old last_tick gives {len(lines)} tick lines, not one: {lines!r}")
            return 1
        if not lines[0].startswith("tick: ok"):
            report(f"{label} a fresh heartbeat is not reported ok: {lines[0]!r}")
            return 1
        if fresh not in lines[0]:
            report(f"{label} a fresh heartbeat is ok without saying when the tick last ran: {lines[0]!r}")
            return 1
        set_last_tick(state, None)
        lines = doctor_tick_lines(wt, env)
        if len(lines) != 1:
            report(f"{label} a declared tick with no last_tick gives {len(lines)} tick lines, not one: {lines!r}")
            return 1
        if not lines[0].startswith("tick: problem"):
            report(f"{label} a declared tick that never ran is not a problem: {lines[0]!r}")
            return 1
        if "never" not in lines[0]:
            report(f"{label} a declared tick that never ran does not say it never ran: {lines[0]!r}")
            return 1
        set_last_tick(state, "last tuesday")
        lines = doctor_tick_lines(wt, env)
        if len(lines) != 1:
            report(f"{label} an unreadable last_tick gives {len(lines)} tick lines, not one: {lines!r}")
            return 1
        if not lines[0].startswith("tick: problem"):
            report(f"{label} an unreadable last_tick is not a problem: {lines[0]!r}")
            return 1
        if "last tuesday" not in lines[0]:
            report(f"{label} an unreadable last_tick is a problem that does not name the value: {lines[0]!r}")
            return 1
        config = wt["dev-a"] / "keel" / "config.yaml"
        config.write_text("", encoding="utf-8")
        set_last_tick(state, ago(minutes=1))
        lines = doctor_tick_lines(wt, env)
        if len(lines) != 1:
            report(f"{label} a recorded heartbeat with no tick declared gives {len(lines)} tick lines, not one: {lines!r}")
            return 1
        if not lines[0].startswith("tick: ok"):
            report(f"{label} a recorded heartbeat is not read when nothing declares a tick: {lines[0]!r}")
            return 1
    if label.rstrip(":") not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} the scenario registry does not include it.")
        return 1
    report(f"{label.rstrip(':')} scenario passed.")
    return 0


def validate_doctor_ignores_repo_without_tick_scenario() -> int:
    """Issue #510 D3: a repository that declares no tick and never ran one gets no `tick` line."""
    label = "doctor-ignores-repo-without-tick:"
    with tempfile.TemporaryDirectory(prefix="keel-tick-doctor-none-") as raw:
        try:
            _repo, env, wt, state = tick_heartbeat_scratch(Path(raw))
        except RuntimeError as error:
            report(f"{label} {error}")
            return 1
        config = wt["dev-a"] / "keel" / "config.yaml"
        config.write_text("", encoding="utf-8")
        set_last_tick(state, None)
        lines = doctor_tick_lines(wt, env)
        if lines:
            report(f"{label} doctor checks a tick nobody declared: {lines!r}")
            return 1
    if label.rstrip(":") not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} the scenario registry does not include it.")
        return 1
    report(f"{label.rstrip(':')} scenario passed.")
    return 0


def validate_project_local_worktree_scenario() -> int:
    """Create and reuse project-local Git worktrees through the public CLI."""
    with tempfile.TemporaryDirectory(prefix="keel-project-worktree-") as raw:
        root = Path(raw).resolve()
        env = os.environ.copy()
        env.pop("KEEL_CHAT_ROLE", None)
        env.pop("KEEL_MAIL_ROLE", None)

        def git(cwd: Path, *args: str, check: bool = True):
            return subprocess.run(["git", *args], cwd=cwd, env=env, check=check,
                                  capture_output=True, text=True)

        for project in ("project one", "project two"):
            repo = root / project / "repo"
            repo.mkdir(parents=True)
            git(repo, "init", "-qb", "main")
            git(repo, "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
                "commit", "--allow-empty", "-qm", project)
            first = git(repo, "rev-parse", "HEAD").stdout.strip()
            git(repo, "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
                "commit", "--allow-empty", "-qm", "second commit")
            head = git(repo, "rev-parse", "HEAD").stdout.strip()
            local = repo / "local-edit"
            local.write_text(project, encoding="utf-8")
            review = repo.parent / "worktrees" / "review"
            other = review.parent / "another"

            def add(*args):
                return run_keel(root, "worktrees", "add", "--repo", str(repo), "--json", *args, env=env)

            opened = add("--path", "../worktrees/review", "--branch", "codex/review")
            assert opened.returncode == 0, opened.stderr
            assert json.loads(opened.stdout) == {"path": str(review), "branch": "codex/review", "base": head}
            assert not (review / local.name).exists()
            bound = run_keel(review, "role", "--set", "review", env=env)
            assert bound.returncode == 0, bound.stderr

            opened = add("--path", str(other), "--branch", "codex/another", "--base", first)
            assert opened.returncode == 0, opened.stderr
            assert json.loads(opened.stdout)["base"] == first
            assert git(other, "rev-parse", "HEAD").stdout.strip() == first
            listed = run_keel(repo, "worktrees", "--json", env=env)
            assert listed.returncode == 0, listed.stderr
            rows = {row["path"]: row for row in json.loads(listed.stdout)["worktrees"]}
            assert set(rows) == {str(repo), str(review), str(other)}, rows
            assert rows[str(review)]["role"] == "review"

            edit = review / "uncommitted"
            edit.write_text("retain", encoding="utf-8")
            conflict = add("--path", str(review), "--branch", "codex/occupied")
            assert conflict.returncode != 0 and str(review) in conflict.stderr, conflict
            assert not git(repo, "branch", "--list", "codex/occupied").stdout.strip()
            conflict = add("--path", str(review.parent / "unused"), "--branch", "codex/review")
            assert conflict.returncode != 0 and "codex/review" in conflict.stderr, conflict
            assert not (review.parent / "unused").exists()
            assert git(repo, "worktree", "remove", str(review), check=False).returncode != 0
            assert edit.read_text(encoding="utf-8") == "retain"
            assert local.read_text(encoding="utf-8") == project
            git(repo, "worktree", "remove", str(other))
            assert git(repo, "rev-parse", "codex/another").stdout.strip() == first
    report("project-local-worktree scenario passed.")
    return 0


def validate_worktree_overview_scenario() -> int:
    """Read every worktree through the CLI without fetching or changing chat."""
    label = "worktree-overview:"
    with tempfile.TemporaryDirectory(prefix="keel-worktree-overview-") as raw:
        base = Path(raw).resolve()
        repo, remote = base / "repo", base / "remote.git"
        repo.mkdir()
        env = os.environ.copy()
        env.pop("KEEL_CHAT_ROLE", None)
        env.pop("KEEL_MAIL_ROLE", None)

        def git(*args: str, cwd: Path = repo) -> str:
            return subprocess.run(
                ["git", *args], cwd=cwd, env=env, check=True,
                capture_output=True, text=True,
            ).stdout.strip()

        git("init", "-q", "-b", "main")
        git("config", "user.email", "test@example.invalid")
        git("config", "user.name", "Worktree test")
        (repo / "seed").write_text("base\n", encoding="utf-8")
        git("add", "seed")
        git("commit", "-qm", "base #99")
        git("init", "--bare", "-q", str(remote))
        git("remote", "add", "origin", str(remote))
        git("push", "-qu", "origin", "main")
        git("symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main")
        a, b, gone = base / "a", base / "b", base / "gone"
        git("worktree", "add", "-qb", "feature", str(a), "main")
        git("branch", "--set-upstream-to=origin/main", "feature")
        (a / "feature").write_text("feature\n", encoding="utf-8")
        git("add", "feature", cwd=a)
        git("commit", "-qm", "feature #12", "-m", "References #12 again", cwd=a)
        git("worktree", "add", "-q", "--detach", str(b), "main")
        (b / "uncommitted").write_text("dirty\n", encoding="utf-8")
        git("worktree", "add", "-q", "--detach", str(gone), "main")
        git("worktree", "lock", "--reason", "test lock", str(a))
        shutil.rmtree(gone)
        bound = run_keel(a, "role", "--set", "pm", env=env)
        if bound.returncode != 0:
            report(f"{label} could not bind pm: {bound.stderr}")
            return 1
        chat = Path(git("rev-parse", "--path-format=absolute", "--git-common-dir")) / "keel-chat"
        stamp = datetime.now(timezone.utc).isoformat()
        write_text(chat / "presence" / "pm.json", json.dumps({"state": "online", "last_active": stamp}))

        def snapshot() -> dict[str, bytes]:
            return {str(file.relative_to(chat)): file.read_bytes()
                    for file in chat.rglob("*") if file.is_file()}

        before = snapshot()
        repository_before = {str(file.relative_to(repo)): file.read_bytes()
                             for file in repo.rglob("*") if file.is_file()}

        def overview(*args: str) -> subprocess.CompletedProcess[str]:
            # An override for the invoking session must not bind every worktree.
            return run_keel(b, "worktrees", "--repo", str(repo), *args,
                            env={**env, "KEEL_CHAT_ROLE": "caller"})

        result = overview("--json")
        if result.returncode != 0:
            report(f"{label} --json failed: {result.stderr}")
            return 1
        try:
            payload = json.loads(result.stdout)
            rows = {row["path"]: row for row in payload["worktrees"]}
        except (ValueError, KeyError, TypeError):
            report(f"{label} --json lacks worktree data: {result.stdout}")
            return 1
        if set(rows) != {str(repo), str(a), str(b), str(gone)}:
            report(f"{label} did not list every worktree: {rows}")
            return 1
        for tree, expected in (
            (a, {"branch": "feature", "ahead": 1, "behind": 0, "issues": [12],
                 "role": "pm", "upstream": "origin/main", "dirty": 0,
                 "locked": "test lock", "prunable": None}),
            (b, {"branch": None, "dirty": 1, "role": None, "presence": None,
                 "ahead": None, "behind": None, "upstream": None, "issues": []}),
            (gone, {"missing": True}),
        ):
            for key, value in expected.items():
                if rows[str(tree)].get(key) != value:
                    report(f"{label} {tree.name}'s {key} differs: {rows[str(tree)]}")
                    return 1
        if rows[str(a)].get("presence") is not None:
            report(f"{label} a's presence differs: {rows[str(a)]}")
            return 1
        for tree in (repo, a, b):
            row = rows[str(tree)]
            if row.get("head") != git("rev-parse", "--short", "HEAD", cwd=tree):
                report(f"{label} {tree.name}'s short head differs: {row}")
                return 1
            expected_commit = {"subject": git("log", "-1", "--format=%s", cwd=tree),
                               "time": git("log", "-1", "--format=%cI", cwd=tree)}
            if row.get("lastCommit") != expected_commit:
                report(f"{label} {tree.name}'s last commit differs: {row}")
                return 1
        if not rows[str(gone)].get("prunable"):
            report(f"{label} missing worktree lacks Git's prunable marker: {rows[str(gone)]}")
            return 1
        text = overview()
        if text.returncode != 0:
            report(f"{label} text output failed: {text.stderr}")
            return 1
        for needle in ("main", "as of the last fetch", str(a), str(b), str(gone), "missing"):
            if needle not in text.stdout:
                report(f"{label} text output lacks {needle!r}: {text.stdout}")
                return 1
        issues = base / "issues.json"
        updated = "2026-10-05T08:00:00Z"
        write_text(issues, json.dumps([{"number": 12, "updatedAt": updated}]))
        timed = overview("--issues", str(issues), "--json")
        if timed.returncode != 0:
            report(f"{label} passed issues file failed: {timed.stderr}")
            return 1
        timed_rows = {row["path"]: row for row in json.loads(timed.stdout)["worktrees"]}
        if timed_rows[str(a)].get("issueUpdates") != [{"number": 12, "updatedAt": updated}]:
            report(f"{label} issue 12 does not carry the passed updatedAt: {timed.stdout}")
            return 1
        timed_text = overview("--issues", str(issues))
        if updated not in timed_text.stdout:
            report(f"{label} text output lacks issue 12's passed time: {timed_text.stdout}")
            return 1
        write_text(issues, "[]")
        absent = overview("--issues", str(issues), "--json")
        if absent.returncode != 0:
            report(f"{label} empty issue array failed: {absent.stderr}")
            return 1
        absent_rows = {row["path"]: row for row in json.loads(absent.stdout)["worktrees"]}
        if absent_rows[str(a)].get("issueUpdates") != [{"number": 12, "updatedAt": None}]:
            report(f"{label} absent issue time is not null: {absent.stdout}")
            return 1
        bad = base / "bad.json"
        for content in ("not JSON", "{}", '[{"number": 12}]'):
            write_text(bad, content)
            refused = overview("--issues", str(bad))
            if refused.returncode != 1:
                report(f"{label} malformed --issues did not exit 1: {refused.returncode}")
                return 1
            if str(bad) not in refused.stderr:
                report(f"{label} malformed --issues does not name the file: {refused.stderr}")
                return 1
            if refused.stdout:
                report(f"{label} malformed --issues printed partial output: {refused.stdout}")
                return 1
        missing = base / "missing.json"
        refused = overview("--issues", str(missing))
        if refused.returncode != 1:
            report(f"{label} missing --issues did not exit 1: {refused.returncode}")
            return 1
        if str(missing) not in refused.stderr:
            report(f"{label} missing --issues does not name the file: {refused.stderr}")
            return 1
        if refused.stdout:
            report(f"{label} missing --issues printed partial output: {refused.stdout}")
            return 1
        if snapshot() != before:
            report(f"{label} the chat store's files changed")
            return 1
        repository_after = {str(file.relative_to(repo)): file.read_bytes()
                            for file in repo.rglob("*") if file.is_file()}
        if repository_after != repository_before:
            report(f"{label} the repository's files changed (including Git indexes and refs)")
            return 1
    report(f"{label} scenario passed")
    return 0


# A claude for the hand-over's host contract (#408): `agents --json` from a rows
# file, `stop` that drops the row's status and pid at once and ends the process
# a second later (`late`) or never (`never`), as measured on 2.1.304 (row 0.32 s,
# return 0.98 s, exit 3.2 s), `rm` that logs whether that process was still
# running, and a new session for `--bg`.
HANDOVER_CONTRACT_FAKE = """#!/usr/bin/env python3
import json, os, subprocess, sys
agents, calls, mode = os.environ['FAKE_AGENTS'], os.environ['FAKE_CALLS'], os.environ.get('FAKE_STOP_MODE', 'late')
argv = sys.argv[1:]
def running(pid):
    try:
        os.kill(pid, 0)
    except OSError:
        return False
    return True
rows = json.loads(open(agents).read())
record = {'argv': argv}
if argv[:1] == ['rm'] and os.environ.get('FAKE_RM_FAIL'):
    open(calls, 'a').write(json.dumps(record) + '\\n'); sys.stderr.write(os.environ['FAKE_RM_FAIL'] + '\\n'); sys.exit(1)
if argv[:1] == ['rm']:
    gone = [row for row in rows if row['id'] == argv[1]]
    record['alive'] = bool(gone) and bool(gone[0].get('_pid')) and running(gone[0]['_pid'])
    rows = [row for row in rows if row['id'] != argv[1]]
open(calls, 'a').write(json.dumps(record) + '\\n')
if argv[:2] == ['agents', '--json']:
    print(json.dumps([{k: v for k, v in row.items() if not k.startswith('_')} for row in rows])); sys.exit(0)
if argv[:1] == ['stop']:
    for row in rows:
        if row['id'] == argv[1] and 'status' in row:
            pid = row.pop('pid', None); row.pop('status', None); row['state'] = 'stopped'; row['_pid'] = pid
            if pid and mode == 'late':
                subprocess.Popen(['sh', '-c', f'sleep 1; kill {pid}'], start_new_session=True,
                                 stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    open(agents, 'w').write(json.dumps(rows)); print('stopped ' + argv[1]); sys.exit(0)
if argv[:1] == ['--bg']:
    rows.append({'kind': 'background', 'name': 'verify', 'sessionId': 'newsess1-0000-0000-0000-000000000000', 'id': 'newsess1',
                 'status': 'busy', 'state': 'working', 'pid': os.getpid(), 'cwd': os.getcwd(), 'startedAt': 1792600000000})
    open(agents, 'w').write(json.dumps(rows)); print('backgrounded · newsess1 · verify'); sys.exit(0)
open(agents, 'w').write(json.dumps(rows)); print('ok')
"""


HANDOVER_RETRY_FAKE = """#!/usr/bin/env python3
import json, os, sys, time
agents, calls = os.environ['FAKE_AGENTS'], os.environ['FAKE_CALLS']
argv = sys.argv[1:]
def load():
    return json.loads(open(agents).read())
def save(rows):
    tmp = agents + '.' + str(os.getpid())
    open(tmp, 'w').write(json.dumps(rows)); os.replace(tmp, agents)
open(calls, 'a').write(json.dumps({'argv': argv}) + '\\n')
if argv[:2] == ['agents', '--json']:
    print(json.dumps([{k: v for k, v in row.items() if not k.startswith('_')} for row in load()])); sys.exit(0)
if argv[:1] == ['stop']:
    rows = load()
    for row in rows:
        if row['id'] == argv[1] and 'status' in row:
            row.pop('status', None); pid = row.pop('pid', None); row['state'] = 'stopped'
            if pid:
                try:
                    os.kill(pid, 9)
                except OSError:
                    pass
    save(rows); print('stopped ' + argv[1]); sys.exit(0)
if argv[:1] == ['--bg'] and '--resume' not in argv:
    failing = os.environ.get('FAKE_BG_FAILS', '0')
    count = os.environ['FAKE_CALLS'] + '.starts'
    made = int(open(count).read()) if os.path.exists(count) else 0
    open(count, 'w').write(str(made + 1))
    if failing == 'always' or made < int(failing):
        print('Workspace not trusted.', file=sys.stderr); sys.exit(1)
    new = 'newsess%d-0000-0000-0000-000000000000' % (made + 1)
    rows = load()
    rows.append({'kind': 'background', 'name': argv[2], 'sessionId': new, 'id': new[:8], 'status': 'busy', 'state': 'working',
                 'pid': os.getpid(), 'cwd': os.getcwd(), 'startedAt': int(time.time() * 1000)})
    save(rows)
    time.sleep(float(os.environ.get('FAKE_BG_SLEEP', '0')))
    print('backgrounded · ' + new[:8] + ' · ' + argv[2]); sys.exit(0)
print('ok')
"""


def per_worktree_change(repo: Path, name: str, *, blocked: bool = False, owner: str | None = None) -> None:
    """An actionable change; `blocked` drops its evidence-first Reason so it cannot compile."""
    tasks = task_capsule_compact_fixture()
    if blocked:
        tasks = "".join(line for line in tasks.splitlines(keepends=True) if "- Reason:" not in line)
    write_text(repo / f"openspec/changes/{name}/proposal.md", f"## Why\n\n{name}.\n\n## What Changes\n\n- {name}.\n")
    write_text(repo / f"openspec/changes/{name}/tasks.md", tasks)
    if owner:
        write_text(repo / f"openspec/changes/{name}/.openspec.yaml", f"schema: spec-driven\nkeel:\n  owner: {owner}\n")


def validate_context_per_worktree_scenario() -> int:
    """Issue #241: a change that belongs to another worktree is context here.

    Ownership is the change's `owner:` role first, then committed branch
    history beyond the default branch; a change belonging elsewhere is listed
    and does not set this session's status. Explicit selection still reaches it.
    """
    label = "context-per-worktree:"
    with tempfile.TemporaryDirectory(prefix="keel-context-worktree-") as raw:
        base = Path(raw)
        main = mailbox_repository(base / "main")
        per_worktree_change(main, "broken", blocked=True)
        per_worktree_change(main, "owned", owner="verify")
        subprocess.run(["git", "add", "-A"], cwd=main, check=True, capture_output=True)
        subprocess.run(["git", "commit", "-q", "-m", "changes"], cwd=main, check=True, capture_output=True)
        rtl = chat_worktree(main, base / "rtl")
        verify = chat_worktree(main, base / "verify")
        review = chat_worktree(main, base / "review")
        env = chat_environment()
        for cwd, role in ((rtl, "rtl"), (verify, "verify"), (review, "review")):
            run_keel(cwd, "role", "--set", role, env=env)
        (rtl / "openspec/changes/broken/proposal.md").write_text("## Why\n\nbroken, edited on rtl.\n\n## What Changes\n\n- broken.\n", encoding="utf-8")
        subprocess.run(["git", "commit", "-q", "-am", "edit broken"], cwd=rtl, check=True, capture_output=True)

        def context(cwd: Path, *args: str) -> dict:
            result = run_keel(cwd, "context", "--json", *args, env=env)
            try:
                return json.loads(result.stdout)
            except json.JSONDecodeError:
                return {"error": (result.stdout or result.stderr).strip()}

        here = context(review)
        if here.get("status") != "idle":
            report(f"{label} review is {here.get('status')!r}, not idle: {here}")
            return 1
        elsewhere = {e.get("change"): e for e in here.get("elsewhere", [])}
        broken = elsewhere.get("broken", {})
        if broken.get("status") != "blocked":
            report(f"{label} review does not list broken as blocked: {here.get('elsewhere')!r}")
            return 1
        if broken.get("worktree") != str(rtl.resolve()):
            report(f"{label} review does not place broken in worktree rtl: {here.get('elsewhere')!r}")
            return 1
        if elsewhere.get("owned", {}).get("owner") != "verify":
            report(f"{label} review does not list owned as belonging to verify: {here.get('elsewhere')!r}")
            return 1

        theirs = context(rtl)
        if theirs.get("status") != "blocked":
            report(f"{label} rtl is {theirs.get('status')!r}, not blocked by its own change: {theirs}")
            return 1
        if [e.get("change") for e in theirs.get("elsewhere", [])] != ["owned"]:
            report(f"{label} rtl does not list only owned as elsewhere: {theirs.get('elsewhere')!r}")
            return 1

        owner = context(verify)
        if (owner.get("selection") or {}).get("change") != "owned":
            report(f"{label} verify does not select its owned change: {owner}")
            return 1
        if owner.get("status") != "ready":
            report(f"{label} verify's owned change is {owner.get('status')!r}, not ready: {owner}")
            return 1

        explicit = context(review, "--change", "broken")
        if (explicit.get("selection") or {}).get("change") != "broken" and explicit.get("status") != "blocked":
            report(f"{label} explicit selection in review did not reach broken: {explicit}")
            return 1
    report("context-per-worktree scenario passed.")
    return 0


def validate_worktree_notes_scenario() -> int:
    with tempfile.TemporaryDirectory(prefix="keel-notes-") as raw:
        base = Path(raw)
        repo = mailbox_repository(base / "project")
        env = chat_environment()

        def call(*args, root=repo, body=None):
            return subprocess.run(["node", str(ROOT / "bin/keel.js"), "note", *args, "--json"],
                                  cwd=root, env=env, input=body, text=True, capture_output=True)

        def note(*args, **kwargs):
            result = call(*args, **kwargs)
            assert result.returncode == 0, result.stderr
            return json.loads(result.stdout)

        def git(*args):
            return subprocess.check_output(["git", *args], cwd=repo, text=True).strip()

        write_text(repo / "openspec/specs/.keep", "")
        def compare_notes(label):
            def context():
                return json.loads(run_keel(repo, "context", "--json", env=env).stdout)
            original = context()
            if label == "drift":
                assert "drift" in str(original).lower(), original
            else:
                assert original["status"] == {"valid handoff": "ready", "invalid handoff": "blocked"}.get(label, label), original
            key = note("save", "--title", "private title", body="private decision")["id"]
            view = context()
            startup = session_start_context(run_session_start_hook(
                repo, {"hook_event_name": "SessionStart", "source": "startup", "cwd": str(repo)},
                keel_cli=f'node "{ROOT / "bin" / "keel.js"}"')) or ""
            text = run_keel(repo, "context", env=env).stdout
            assert view.pop("notes", {}) == {"count": 1, "command": "keel note list"}, label
            assert view == original, label
            for output in (startup, text, str(view)):
                assert "private decision" not in output and "private title" not in output
            assert "keel note list" in startup and "keel note list" in text, label
            assert note("clear", key)["cleared"] == key
            assert context() == original
        compare_notes("idle")
        assert note("check")["ahead"] is None
        git("branch", "base")
        git("branch", "--set-upstream-to=base")
        git("commit", "--allow-empty", "-qm", "local")
        for name in ("one", "two"):
            per_worktree_change(repo, name)
        durable = [repo / "keel/HANDOFF.md", repo / ".git/keel-chat/shift/legacy.md",
                   repo / ".git/keel-chat/codex-roles/old.json"]
        compare_notes("ambiguous")
        pointer = "---\nschema: keel-handoff/v1\nowner: openspec/changes/one/tasks.md#1.1\naction: task-start\nreason: choose one\n---\n"
        write_text(durable[0], pointer)
        compare_notes("valid handoff")
        write_text(durable[0], pointer.replace("/one/", "/missing/"))
        compare_notes("invalid handoff")
        durable[0].unlink()
        task = repo / "openspec/changes/one/tasks.md"
        original_task = task.read_text()
        run_keel(repo, "gate", "task-start", "--change", "one", "--task", "1.1", "--record", env=env).check_returncode()
        write_text(durable[0], pointer)
        write_text(task, task.read_text().replace("Reason:", "Reason: changed "))
        compare_notes("drift")
        write_text(task, original_task)
        durable[0].unlink()
        facts = note("check")
        for file in durable:
            write_text(file, '{"original":true}')
        before = git("status", "--porcelain")
        assert facts["dirty"] and facts["ahead"] == 1 and "one" in str(facts) and "two" in str(facts), facts
        with ThreadPoolExecutor(2) as pool:
            ids = list(pool.map(lambda x: note("save", "--title", x, body=x+" body\n")["id"], ("A", "B")))
        assert len(set(ids)) == 2
        folder = repo / ".git/keel-notes"
        write_text(folder / ".interrupted.tmp", "partial")
        assert len(note("list")) == 2
        for _ in range(2):
            for key, title in zip(ids, ("A", "B")):
                assert note("show", key)["body"] == title+" body\n"
        assert "body" not in str(note("list"))
        assert git("status", "--porcelain") == before
        assert all(file.read_text() == '{"original":true}' for file in durable)
        assert run_keel(repo, "shift", "check", env=env).returncode == 2
        git("switch", "-qc", "next")
        git("commit", "--allow-empty", "-qm", "advance")
        run_keel(repo, "role", "--set", "review", env=env).check_returncode()
        other = chat_worktree(repo, base / "another")
        run_keel(other, "role", "--share", "review", env=env).check_returncode()
        assert set(note("show", ids[0]).get("drift", [])) == {"branch", "base", "role"}, "missing drift"
        assert all(row["drift"] for row in note("list"))
        external = base / "outside"
        key = "88888888-8888-4888-8888-888888888888"
        write_text(external, json.dumps({**note("show", ids[0]), "id": key, "body": "secret"}))
        (folder / (key + ".json")).symlink_to(external)
        for action in ("show", "clear"):
            assert call(action, ids[0], root=other).returncode
            for args in ((), ("../outside",), (key,), (ids[0], ids[1])):
                denied = call(action, *args)
                assert denied.returncode and "secret" not in denied.stdout
        assert note("clear", ids[0])["cleared"] == ids[0]
        assert [row["id"] for row in note("list")] == [ids[1]] and external.exists()
        assert all(file.read_text() == '{"original":true}' for file in durable)
    report("worktree-notes scenario passed.")
    return 0


def validate_session_role_identity_scenario() -> int:
    """Issue #245: the chat role is the session's identity.

    `keel context` carries the bound role and the SessionStart projection
    names it; an unbound worktree among bound ones is reminded; a repository
    with no roles is unchanged.
    """
    label = "session-role-identity:"
    with tempfile.TemporaryDirectory(prefix="keel-role-identity-") as raw:
        base = Path(raw)
        repo = mailbox_repository(base / "repo")
        plain = mailbox_repository(base / "plain")
        # The SessionStart hook projects only where OpenSpec is present.
        for root in (repo, plain):
            write_text(root / "openspec/specs/.keep", "")
            subprocess.run(["git", "add", "-A"], cwd=root, check=True, capture_output=True)
            subprocess.run(["git", "commit", "-q", "-m", "openspec"], cwd=root, check=True, capture_output=True)
        rtl = chat_worktree(repo, base / "rtl")
        loose = chat_worktree(repo, base / "loose")
        env = chat_environment()
        run_keel(rtl, "role", "--set", "rtl", env=env)

        def both(cwd: Path) -> tuple[dict, str]:
            context = json.loads(run_keel(cwd, "context", "--json", env=env).stdout)
            session = run_session_start_hook(
                cwd, {"hook_event_name": "SessionStart", "source": "startup", "cwd": str(cwd)},
                keel_cli=f'node "{ROOT / "bin" / "keel.js"}"',
            )
            return context, session_start_context(session) or ""

        detached = base / "review copy"
        subprocess.run(["git", "worktree", "add", "-q", "--detach", str(detached)], cwd=repo, check=True)
        run_keel(detached, "role", "--set", "review", env=env).check_returncode()
        other = mailbox_repository(base / "other")
        run_keel(other, "role", "--set", "review", env=env).check_returncode()
        sub = detached / "openspec"
        def snapshot():
            return [subprocess.check_output(["git", "status", "--porcelain"], cwd=root)
                    for root in (repo, rtl, detached, plain)]
        original = snapshot()
        query = run_keel(sub, "worktrees", "--role", "review", "--json", env=env)
        if query.returncode:
            report(f"{label} role filter unavailable: {query.stderr}")
            return 1
        rows = json.loads(query.stdout)["worktrees"]
        assert len(rows) == 1 and rows[0]["current"] and rows[0]["branch"] is None
        assert "detached" in run_keel(sub, "worktrees", "--role", "review", env=env).stdout
        for root in (repo, rtl, sub):
            match = run_keel(root, "role", "--expect", "review", "--json", env=env)
            assert (match.returncode == 0) == (root == sub)
            assert json.loads(match.stdout)["candidates"] == [str(detached)]
        assert not json.loads(run_keel(sub, "worktrees", "--role", "absent", "--json", env=env).stdout)["worktrees"]
        assert original == snapshot()
        detached.rename(base / "moved")
        assert "missing" in run_keel(rtl, "worktrees", "--role", "review", env=env).stdout
        (base / "moved").rename(detached)
        for root, branch in ((rtl, "rtl"), (detached, None)):
            actual, projected = both(root)
            if actual.get("workspace", {}).get("path") != str(root):
                report(f"{label} wrong path in context JSON")
                return 1
            if str(root) not in projected:
                report(f"{label} missing actual workspace in projection")
                return 1
            assert actual["workspace"]["branch"] == branch
        override = json.loads(run_keel(rtl, "context", "--json",
                                      env={**env, "KEEL_CHAT_ROLE": "other"}).stdout)
        assert override["role"] == "rtl" and override["processRole"] == "other"
        guide = rtl / "keel/roles/rtl.md"
        marker = rtl / "ran"
        write_text(guide, f"PRIVATE GUIDE\ntouch {marker}\n")
        indexed, startup = both(rtl)
        text = run_keel(rtl, "context", env=env).stdout
        if indexed.get("guide") != "keel/roles/rtl.md" or not all(
                "keel/roles/rtl.md" in view and "PRIVATE GUIDE" not in view
                for view in (startup, text, json.dumps(indexed))) or marker.exists():
            report(f"{label} missing or unsafe role guide")
            return 1
        guide.unlink()
        empty = json.loads(run_keel(guide.parent, "context", "--json", env=env).stdout)
        if "guide" in empty or "guideError" in empty:
            report(f"{label} unexpected setup prompt")
            return 1
        external = base / "outside"
        write_text(external, "PRIVATE GUIDE")
        for case in ("directory", "unreadable", "external"):
            if case == "directory":
                guide.mkdir()
            elif case == "unreadable":
                write_text(guide, "PRIVATE GUIDE")
                guide.chmod(0)
            else:
                guide.symlink_to(external)
            raw_context = run_keel(guide.parent, "context", "--json", env=env).stdout
            bad = json.loads(raw_context)
            assert "guide" not in bad, f"{case} was offered as a guide"
            assert "rtl.md" in bad.get("guideError", ""), f"missing path: {case}"
            assert "PRIVATE GUIDE" not in raw_context, f"exposed content: {case}"
            for key in ("status", "selection", "role", "nextAction", "authorization"):
                assert bad.get(key) == empty.get(key), f"{case} changed {key}"
            guide.rmdir() if guide.is_dir() else guide.unlink()
        context, note = both(rtl)
        if context.get("role") != "rtl":
            report(f"{label} rtl's context carries role {context.get('role')!r}, not 'rtl'.")
            return 1
        if "worktree role: rtl" not in note:
            report(f"{label} rtl's projection does not name its role: {note!r}")
            return 1

        context, note = both(loose)
        if context.get("role") is not None:
            report(f"{label} the unbound worktree carries role {context.get('role')!r}.")
            return 1
        if not any("keel role --set" in w for w in context.get("warnings", [])):
            report(f"{label} the unbound worktree is not reminded: {context.get('warnings')!r}")
            return 1
        if "keel role --set" not in note:
            report(f"{label} the unbound worktree's projection carries no reminder: {note!r}")
            return 1

        context, note = both(plain)
        if "role" not in context:
            report(f"{label} a role-less repository's context has no role field: {context}")
            return 1
        if context.get("role") is not None:
            report(f"{label} a role-less repository carries role {context.get('role')!r}.")
            return 1
        if any("keel role --set" in w for w in context.get("warnings", [])):
            report(f"{label} a role-less repository is warned: {context.get('warnings')!r}")
            return 1
        if "worktree role:" in note:
            report(f"{label} a role-less repository's projection has a role line: {note!r}")
            return 1
        state = mailbox_common_dir(repo) / "keel-chat"
        original_roles = (state / "roles.json").read_bytes()
        for _ in range(2):
            shared = run_keel(loose, "role", "--share", "rtl", env=env)
            if shared.returncode:
                report(f"{label} cannot share: {shared.stderr}")
                return 1
            assert json.loads(run_keel(loose, "role", "--json", env=env).stdout)["role"] == "rtl"
        write_text(loose / "keel/roles/rtl.md", "review")
        assert both(loose)[0]["guide"] == "keel/roles/rtl.md"
        rows = json.loads(run_keel(repo, "worktrees", "--role", "rtl", "--json", env=env).stdout)
        assert {item["path"] for item in rows["worktrees"]} == {str(rtl), str(loose)}
        assert run_keel(loose, "role", "--set", "other", env=env).returncode
        per_worktree_change(loose, "original", owner="rtl")
        override = {**env, "KEEL_CHAT_ROLE": "rtl"}
        assert not json.loads(run_keel(loose, "context", "--json", env=override).stdout).get("selection")
        write_text(loose / "keel/config.yaml", "read_only_roles:\n  - rtl\n")
        assert both(loose)[0]["readOnly"]["role"] == "rtl"
        race = chat_worktree(repo, base / "race")
        with ThreadPoolExecutor(2) as pool:
            outcomes = list(pool.map(lambda name: run_keel(race, "role", "--share", name, env=env),
                                     ("rtl", "review")))
        assert sum(item.returncode == 0 for item in outcomes) == 1
        write_text(state / "renames.json", '{"rtl":"design"}')
        assert "design" in run_keel(loose, "role", env=env).stdout
        assert run_keel(loose, "role", "--share", "rtl", env=env).returncode
        assert (state / "roles.json").read_bytes() == original_roles
        (state / "roles.json").write_text("{}")
        assert run_keel(loose, "role", env=env).returncode
    report("session-role-identity scenario passed.")
    return 0


def validate_idle_recent_issues_scenario() -> int:
    """Issue #278: an idle result points at the issues the branch referenced.

    From Git alone, newest first and without repeats, in a separate field the
    session projection prints; nothing on the default branch.
    """
    label = "idle-recent-issues:"
    with tempfile.TemporaryDirectory(prefix="keel-idle-recent-") as raw:
        base = Path(raw)
        repo = mailbox_repository(base / "repo")
        write_text(repo / "openspec/specs/.keep", "")
        subprocess.run(["git", "add", "-A"], cwd=repo, check=True, capture_output=True)
        subprocess.run(["git", "commit", "-q", "-m", "openspec"], cwd=repo, check=True, capture_output=True)
        work = chat_worktree(repo, base / "work")
        for message in ("fix the lock lease (#162)", "context per worktree, #182", "follow-up for #162"):
            subprocess.run(["git", "commit", "-q", "--allow-empty", "-m", message], cwd=work, check=True, capture_output=True)

        def look(cwd: Path) -> tuple[dict, str]:
            context = json.loads(run_keel(cwd, "context", "--json").stdout)
            session = run_session_start_hook(
                cwd, {"hook_event_name": "SessionStart", "source": "compact", "cwd": str(cwd)},
                keel_cli=f'node "{ROOT / "bin" / "keel.js"}"',
            )
            return context, session_start_context(session) or ""

        on_main, main_note = look(repo)
        context, note = look(work)
        if context.get("status") != "idle":
            report(f"{label} the worktree is {context.get('status')!r}, not idle.")
            return 1
        if (context.get("recent") or {}).get("issues") != [162, 182]:
            report(f"{label} recent is {context.get('recent')!r}, not issues [162, 182].")
            return 1
        if context.get("reasons") != on_main.get("reasons"):
            report(f"{label} recent issues changed the reasons: {context.get('reasons')!r}")
            return 1
        if "recently referenced: #162, #182" not in note:
            report(f"{label} the projection does not print the recent issues: {note!r}")
            return 1
        if "recent" in on_main:
            report(f"{label} the default branch carries recent: {on_main.get('recent')!r}")
            return 1
        if "recently referenced" in main_note:
            report(f"{label} the default branch's projection prints recent issues: {main_note!r}")
            return 1
    report("idle-recent-issues scenario passed.")
    return 0


def validate_read_only_role_scenario() -> int:
    """Issue #246: a role listed in `read_only_roles:` infers nothing.

    `keel context` reports one idle line naming the role, the session note
    stops asking to select an owner, a malformed entry is reported, and
    explicit selection still works.
    """
    label = "read-only-role:"
    with tempfile.TemporaryDirectory(prefix="keel-read-only-") as raw:
        repo = mailbox_repository(Path(raw) / "repo")
        per_worktree_change(repo, "first")
        per_worktree_change(repo, "second")
        write_authorize_config(repo, "read_only_roles:\n  - review\n  - Not A Role\n")
        env = chat_environment()
        run_keel(repo, "role", "--set", "review", env=env)
        result = run_keel(repo, "context", "--json", env=env)
        try:
            context = json.loads(result.stdout)
        except json.JSONDecodeError:
            report(f"{label} keel context printed no JSON: {result.stdout} {result.stderr}")
            return 1
        if context.get("status") != "idle":
            report(f"{label} a read-only role is {context.get('status')!r}, not idle: {context}")
            return 1
        reasons = context.get("reasons", [])
        if len(reasons) != 1:
            report(f"{label} the read-only result has {len(reasons)} reasons, not one: {reasons!r}")
            return 1
        if "review" not in reasons[0]:
            report(f"{label} the read-only reason does not name review: {reasons!r}")
            return 1
        if (context.get("readOnly") or {}).get("role") != "review":
            report(f"{label} the result carries no readOnly naming review: {context.get('readOnly')!r}")
            return 1
        if not any("Not A Role" in warning for warning in context.get("warnings", [])):
            report(f"{label} the malformed entry is not reported: {context.get('warnings')!r}")
            return 1
        session = run_session_start_hook(
            repo, {"hook_event_name": "SessionStart", "source": "compact", "cwd": str(repo)},
            keel_cli=f'node "{ROOT / "bin" / "keel.js"}"',
        )
        note = session_start_context(session) or ""
        if "read-only session (role review)" not in note:
            report(f"{label} the compaction note does not name the read-only session: {note!r}")
            return 1
        if "select an owner" in note:
            report(f"{label} the compaction note still asks a read-only session to select an owner: {note!r}")
            return 1
        explicit = json.loads(run_keel(repo, "context", "--json", "--change", "first", env=env).stdout)
        if (explicit.get("selection") or {}).get("change") != "first":
            report(f"{label} explicit selection in a read-only session did not select first: {explicit}")
            return 1
    report("read-only-role scenario passed.")
    return 0


def validate_stateless_continuity_scenario() -> int:
    with tempfile.TemporaryDirectory(prefix="keel-context-") as raw_tmp:
        root = Path(raw_tmp)
        repo = root / "explicit"
        repo.mkdir()
        write_text(
            repo / "openspec/changes/demo/tasks.md",
            task_contract_fixture(),
        )

        explicit = run_keel(
            repo,
            "context",
            "--change",
            "demo",
            "--task",
            "1.1",
            "--json",
        )
        if explicit.returncode != 0:
            report("stateless-continuity scenario could not resolve an explicit task.")
            report((explicit.stderr or explicit.stdout).strip())
            return 1
        try:
            payload = json.loads(explicit.stdout)
        except json.JSONDecodeError:
            report("stateless-continuity scenario expected keel context --json output.")
            report(explicit.stdout.strip())
            return 1
        expected = {
            "schemaVersion": 1,
            "status": "ready",
            "selection": {
                "source": "explicit",
                "change": "demo",
                "task": "1.1",
            },
        }
        expected_kind = "task-start"
        if payload.get("nextAction", {}).get("kind") != expected_kind:
            report(
                "stateless-continuity scenario explicit selection reported "
                f"next action {payload.get('nextAction')!r}."
            )
            return 1
        for key, value in expected.items():
            if payload.get(key) != value:
                report(
                    "stateless-continuity scenario explicit selection mismatch: "
                    f"{key}={payload.get(key)!r}"
                )
                return 1

        write_text(
            repo / "openspec/changes/other/tasks.md",
            "# Tasks\n\n## Invalidates\n\n- None.\n\n- [ ] 1.1 Other task\n",
        )
        write_text(
            repo / "keel/HANDOFF.md",
            "---\n"
            "schema: keel-handoff/v1\n"
            "owner: openspec/changes/other/tasks.md#1.1\n"
            "action: task-start\n"
            "reason: Explicit precedence fixture\n"
            "---\n",
        )
        explicit_again = run_keel(
            repo,
            "context",
            "--change",
            "demo",
            "--task",
            "1.1",
            "--json",
        )
        explicit_again_payload = json.loads(explicit_again.stdout)
        if (
            explicit_again.returncode != 0
            or explicit_again_payload.get("selection")
            != {"source": "explicit", "change": "demo", "task": "1.1"}
        ):
            report("stateless-continuity scenario did not prioritize explicit selection.")
            report((explicit_again.stderr or explicit_again.stdout).strip())
            return 1

        inferred_repo = root / "inferred"
        inferred_repo.mkdir()
        tasks_path = inferred_repo / "openspec/changes/only/tasks.md"
        write_text(
            tasks_path,
            task_contract_fixture() + "- [ ] 1.2 Second slice\n",
        )
        before_context = snapshot_files(inferred_repo)
        inferred = run_keel(inferred_repo, "context", "--json")
        after_context = snapshot_files(inferred_repo)
        if inferred.returncode != 0:
            report("stateless-continuity scenario could not infer a unique task.")
            report((inferred.stderr or inferred.stdout).strip())
            return 1
        inferred_payload = json.loads(inferred.stdout)
        if (
            inferred_payload.get("status") != "ready"
            or inferred_payload.get("selection")
            != {"source": "inferred", "change": "only", "task": "1.1"}
            or inferred_payload.get("nextAction", {}).get("kind") != "task-start"
        ):
            report("stateless-continuity scenario unique inference mismatch.")
            report(inferred.stdout.strip())
            return 1
        if before_context != after_context:
            report("stateless-continuity scenario persisted context state.")
            return 1

        write_text(
            tasks_path,
            "# Tasks\n\n## Invalidates\n\n- None.\n\n"
            "- [x] 1.1 First slice\n"
            "- [x] 1.2 Second slice\n",
        )
        recomputed = run_keel(inferred_repo, "context", "--json")
        recomputed_payload = json.loads(recomputed.stdout)
        if (
            recomputed.returncode != 0
            or recomputed_payload.get("status") != "ready"
            or recomputed_payload.get("selection")
            != {"source": "inferred", "change": "only", "task": None}
            or recomputed_payload.get("nextAction", {}).get("kind")
            != "change-close"
        ):
            report("stateless-continuity scenario did not recompute completed state.")
            report((recomputed.stderr or recomputed.stdout).strip())
            return 1

        evidence_repo = root / "evidence"
        evidence_repo.mkdir()
        write_text(
            evidence_repo / "openspec/changes/evidence-ready/tasks.md",
            task_contract_fixture(evidence=("M1: passed",)).replace(
                "      - Status: pending\n",
                "      - Status: pass\n",
            ),
        )
        evidence_ready = run_keel(evidence_repo, "context", "--json")
        evidence_payload = json.loads(evidence_ready.stdout)
        if (
            evidence_ready.returncode != 0
            or evidence_payload.get("nextAction", {}).get("kind") != "task-complete"
        ):
            report("stateless-continuity scenario missed evidence-ready completion.")
            report((evidence_ready.stderr or evidence_ready.stdout).strip())
            return 1

        ambiguous_repo = root / "ambiguous"
        ambiguous_repo.mkdir()
        for change in ("alpha", "beta"):
            write_text(
                ambiguous_repo / f"openspec/changes/{change}/tasks.md",
                task_contract_fixture(),
            )
        write_text(ambiguous_repo / "src/unrelated.txt", "dirty warning\n")
        git_init = subprocess.run(
            ["git", "init", "--quiet"],
            cwd=ambiguous_repo,
            capture_output=True,
            text=True,
            check=False,
        )
        if git_init.returncode != 0:
            report("stateless-continuity scenario could not initialize Git fixture.")
            return 1
        ambiguous = run_keel(ambiguous_repo, "context", "--json")
        ambiguous_payload = json.loads(ambiguous.stdout)
        if (
            ambiguous.returncode != 0
            or ambiguous_payload.get("status") != "ambiguous"
            or ambiguous_payload.get("selection") is not None
            or not any("alpha" in reason and "beta" in reason for reason in ambiguous_payload.get("reasons", []))
            or not any("src/unrelated.txt" in warning for warning in ambiguous_payload.get("warnings", []))
        ):
            report("stateless-continuity scenario guessed among multiple candidates.")
            report((ambiguous.stderr or ambiguous.stdout).strip())
            return 1

        write_text(
            ambiguous_repo / "keel/HANDOFF.md",
            "---\n"
            "schema: keel-handoff/v1\n"
            "owner: openspec/changes/beta/tasks.md#1.1\n"
            "action: task-start\n"
            "reason: Human selected beta\n"
            "---\n",
        )
        handoff = run_keel(ambiguous_repo, "context", "--json")
        handoff_payload = json.loads(handoff.stdout)
        if (
            handoff.returncode != 0
            or handoff_payload.get("status") != "ready"
            or handoff_payload.get("selection")
            != {"source": "handoff", "change": "beta", "task": "1.1"}
            or handoff_payload.get("nextAction", {}).get("kind") != "task-start"
        ):
            report("stateless-continuity scenario did not prioritize valid HANDOFF.")
            report((handoff.stderr or handoff.stdout).strip())
            return 1

        human = run_keel(ambiguous_repo, "context")
        for expected_text in (
            "Keel context: ready",
            "Next action: task-start",
            "Selection: beta#1.1 (handoff)",
        ):
            if human.returncode != 0 or expected_text not in human.stdout:
                report("stateless-continuity scenario human output diverged from JSON.")
                report((human.stderr or human.stdout).strip())
                return 1

        cleared = run_keel(
            ambiguous_repo,
            "context",
            "--clear-handoff",
            "--json",
        )
        cleared_payload = json.loads(cleared.stdout)
        if (
            cleared.returncode != 0
            or (ambiguous_repo / "keel/HANDOFF.md").exists()
            or cleared_payload.get("status") != "ambiguous"
        ):
            report("stateless-continuity scenario clear did not restore inference.")
            report((cleared.stderr or cleared.stdout).strip())
            return 1

        stale_repo = root / "stale"
        stale_repo.mkdir()
        write_text(
            stale_repo / "openspec/changes/current/tasks.md",
            "# Tasks\n\n## Invalidates\n\n- None.\n\n- [ ] 1.1 Current task\n",
        )
        write_text(
            stale_repo / "keel/HANDOFF.md",
            "---\n"
            "schema: keel-handoff/v1\n"
            "owner: openspec/changes/missing/tasks.md#1.1\n"
            "action: task-start\n"
            "reason: Stale fixture\n"
            "---\n",
        )
        stale = run_keel(stale_repo, "context", "--json")
        stale_payload = json.loads(stale.stdout)
        if (
            stale.returncode != 0
            or stale_payload.get("status") != "blocked"
            or stale_payload.get("selection") is not None
            or not any("missing" in reason.lower() for reason in stale_payload.get("reasons", []))
        ):
            report("stateless-continuity scenario stale HANDOFF fell through.")
            report((stale.stderr or stale.stdout).strip())
            return 1

        write_text(
            stale_repo / "openspec/changes/current/tasks.md",
            "# Tasks\n\n## Invalidates\n\n- None.\n\n- [x] 1.1 Current task\n",
        )
        write_text(
            stale_repo / "keel/HANDOFF.md",
            "---\n"
            "schema: keel-handoff/v1\n"
            "owner: openspec/changes/current/tasks.md#1.1\n"
            "action: task-start\n"
            "reason: Completed fixture\n"
            "---\n",
        )
        completed_owner = run_keel(stale_repo, "context", "--json")
        completed_payload = json.loads(completed_owner.stdout)
        if (
            completed_owner.returncode != 0
            or completed_payload.get("status") != "blocked"
            or not any(
                "already complete" in reason
                for reason in completed_payload.get("reasons", [])
            )
        ):
            report("stateless-continuity scenario accepted completed HANDOFF owner.")
            report((completed_owner.stderr or completed_owner.stdout).strip())
            return 1

        write_text(
            stale_repo / "openspec/changes/current/tasks.md",
            "# Tasks\n\n## Invalidates\n\n- None.\n\n- [ ] 1.1 Current task\n",
        )
        write_text(
            stale_repo / "keel/HANDOFF.md",
            "---\n"
            "schema: keel-handoff/v1\n"
            "owner: openspec/changes/current/tasks.md#1.1\n"
            "action: task-start\n"
            "reason: Extra-field fixture\n"
            "summary: copied state is forbidden\n"
            "---\n",
        )
        extra_field = run_keel(stale_repo, "context", "--json")
        if (
            extra_field.returncode != 0
            or json.loads(extra_field.stdout).get("status") != "blocked"
        ):
            report("stateless-continuity scenario accepted non-pointer HANDOFF state.")
            report((extra_field.stderr or extra_field.stdout).strip())
            return 1

        write_text(
            stale_repo / "keel/HANDOFF.md",
            "---\n"
            "schema: keel-handoff/v1\n"
            "owner: openspec/changes/current/tasks.md#1.1\n",
        )
        parse_failure = run_keel(stale_repo, "context", "--json")
        if (
            parse_failure.returncode == 0
            or "context input error" not in parse_failure.stderr
        ):
            report("stateless-continuity scenario did not expose HANDOFF parse failure.")
            report((parse_failure.stderr or parse_failure.stdout).strip())
            return 1

        discuss_repo = root / "discuss"
        discuss_repo.mkdir()
        write_text(
            discuss_repo / "openspec/changes/seed/notes.md",
            "# Discussion seed\n",
        )
        discuss = run_keel(discuss_repo, "context", "--json")
        if (
            discuss.returncode != 0
            or json.loads(discuss.stdout).get("nextAction", {}).get("kind") != "discuss"
        ):
            report("stateless-continuity scenario missed discuss transition.")
            report((discuss.stderr or discuss.stdout).strip())
            return 1

        author_repo = root / "author"
        author_repo.mkdir()
        write_text(
            author_repo / "openspec/changes/draft/proposal.md",
            "# Proposal\n",
        )
        author = run_keel(author_repo, "context", "--json")
        if (
            author.returncode != 0
            or json.loads(author.stdout).get("nextAction", {}).get("kind") != "author"
        ):
            report("stateless-continuity scenario missed author transition.")
            report((author.stderr or author.stdout).strip())
            return 1

        idle_repo = root / "idle"
        idle_repo.mkdir()
        write_text(idle_repo / ".codex/memories/native.md", "not authority\n")
        write_text(idle_repo / ".claude/goals/native.md", "not authority\n")
        before_idle = snapshot_files(idle_repo)
        idle = run_keel(idle_repo, "context", "--json")
        after_idle = snapshot_files(idle_repo)
        idle_payload = json.loads(idle.stdout)
        if (
            idle.returncode != 0
            or idle_payload.get("status") != "idle"
            or idle_payload.get("selection") is not None
            or idle_payload.get("nextAction", {}).get("kind") != "none"
        ):
            report("stateless-continuity scenario no-work state was not idle.")
            report((idle.stderr or idle.stdout).strip())
            return 1
        if before_idle != after_idle:
            report("stateless-continuity scenario changed native runtime state.")
            return 1

        install_repo = root / "install"
        install_repo.mkdir()
        installed = run_keel(install_repo, "--install", "--target", "codex")
        if installed.returncode != 0:
            report("stateless-continuity scenario install failed.")
            report((installed.stderr or installed.stdout).strip())
            return 1
        if (install_repo / "keel/HANDOFF.md").exists():
            report("stateless-continuity scenario new install created HANDOFF.")
            return 1
        installed_context = run_keel(install_repo, "context", "--json")
        if (
            installed_context.returncode != 0
            or json.loads(installed_context.stdout).get("status") != "idle"
        ):
            report("stateless-continuity scenario absent HANDOFF blocked inference.")
            report((installed_context.stderr or installed_context.stdout).strip())
            return 1

        init_repo = root / "init"
        init_repo.mkdir()
        initialized = run_keel(init_repo, "--init", "--target", "opencode")
        if (
            initialized.returncode != 0
            or (init_repo / "keel/HANDOFF.md").exists()
        ):
            report("stateless-continuity scenario new init created HANDOFF.")
            report((initialized.stderr or initialized.stdout).strip())
            return 1

        legacy_bytes = (
            "# HANDOFF\r\n\r\n"
            "active-change: preserve-me\r\n"
            "说明: 不要改写\r\n"
        ).encode("utf-8")
        legacy_path = install_repo / "keel/HANDOFF.md"
        legacy_path.parent.mkdir(parents=True, exist_ok=True)
        legacy_path.write_bytes(legacy_bytes)
        legacy_install = run_keel(install_repo, "--install", "--target", "codex")
        if (
            legacy_install.returncode != 0
            or legacy_path.read_bytes() != legacy_bytes
            or "handoff: legacy" not in legacy_install.stdout.lower()
        ):
            report("stateless-continuity scenario install did not preserve legacy HANDOFF.")
            report((legacy_install.stderr or legacy_install.stdout).strip())
            return 1
        legacy_check = run_keel(install_repo, "--check", "--target", "codex")
        if (
            legacy_check.returncode != 0
            or legacy_path.read_bytes() != legacy_bytes
            or "handoff: legacy" not in legacy_check.stdout.lower()
            or "keel context --clear-handoff" not in legacy_check.stdout
        ):
            report("stateless-continuity scenario check did not diagnose legacy HANDOFF.")
            report((legacy_check.stderr or legacy_check.stdout).strip())
            return 1
        legacy_doctor = run_keel(install_repo, "--doctor", "--target", "codex")
        if (
            legacy_doctor.returncode != 0
            or legacy_path.read_bytes() != legacy_bytes
            or "handoff: legacy" not in legacy_doctor.stdout.lower()
        ):
            report("stateless-continuity scenario doctor did not preserve legacy HANDOFF.")
            report((legacy_doctor.stderr or legacy_doctor.stdout).strip())
            return 1
        legacy_context = run_keel(install_repo, "context", "--json")
        legacy_payload = json.loads(legacy_context.stdout)
        if (
            legacy_context.returncode != 0
            or legacy_payload.get("status") != "blocked"
            or legacy_path.read_bytes() != legacy_bytes
        ):
            report("stateless-continuity scenario legacy context was not conservative.")
            report((legacy_context.stderr or legacy_context.stdout).strip())
            return 1

        backlog_repo = root / "backlog"
        backlog_repo.mkdir()
        write_text(
            backlog_repo / "openspec/changes/executable/tasks.md",
            task_contract_fixture(),
        )
        write_text(
            backlog_repo / "openspec/changes/follow-up-backlog/tasks.md",
            "# Follow-up Backlog\n\n## Deferred Items\n\nNone.\n",
        )
        backlog_context = run_keel(backlog_repo, "context", "--json")
        backlog_payload = json.loads(backlog_context.stdout)
        if (
            backlog_context.returncode != 0
            or backlog_payload.get("status") != "ready"
            or backlog_payload.get("selection")
            != {"source": "inferred", "change": "executable", "task": "1.1"}
            or not any(
                "follow-up-backlog" in warning
                for warning in backlog_payload.get("warnings", [])
            )
        ):
            report(
                "stateless-continuity scenario let a storage-only backlog create ambiguity."
            )
            report((backlog_context.stderr or backlog_context.stdout).strip())
            return 1

        anchor_repo = root / "anchor"
        anchor_repo.mkdir()
        anchor_tasks = task_contract_fixture()
        anchor_path = anchor_repo / "openspec/changes/demo/tasks.md"
        write_text(anchor_path, anchor_tasks)
        anchored_start = run_keel(
            anchor_repo,
            "gate",
            "task-start",
            "--change",
            "demo",
            "--task",
            "1.1",
            "--json",
        )
        anchored_payload = json.loads(anchored_start.stdout)
        anchor = (
            anchored_payload.get("contract", {})
            .get("fingerprint", {})
            .get("value", "")
        )
        if anchored_start.returncode != 0 or not re.fullmatch(r"[0-9a-f]{64}", anchor):
            report("stateless-continuity scenario could not create a task anchor.")
            report((anchored_start.stderr or anchored_start.stdout).strip())
            return 1
        anchored_tasks = anchor_tasks.replace(
            "  - Evidence:\n",
            "  - Evidence:\n"
            f"    - Contract: keel-task-capsule/v1 sha256:{anchor}\n",
        )
        write_text(anchor_path, anchored_tasks)
        matching = run_keel(
            anchor_repo,
            "context",
            "--change",
            "demo",
            "--task",
            "1.1",
            "--json",
        )
        matching_payload = json.loads(matching.stdout)
        if (
            matching.returncode != 0
            or matching_payload.get("status") != "ready"
            or matching_payload.get("nextAction", {}).get("kind") != "task-start"
        ):
            report("stateless-continuity scenario did not resume a matching anchor.")
            report((matching.stderr or matching.stdout).strip())
            return 1

        write_text(
            anchor_path,
            anchored_tasks.replace("src/feature.js", "src/drifted-feature.js"),
        )
        drifted_context = run_keel(
            anchor_repo,
            "context",
            "--change",
            "demo",
            "--task",
            "1.1",
            "--json",
        )
        drifted_payload = json.loads(drifted_context.stdout)
        if (
            drifted_context.returncode != 0
            or drifted_payload.get("status") != "blocked"
            or not any(
                "fingerprint" in reason.lower() or "drift" in reason.lower()
                for reason in drifted_payload.get("reasons", [])
            )
        ):
            report("stateless-continuity scenario accepted a drifted task anchor.")
            report((drifted_context.stderr or drifted_context.stdout).strip())
            return 1

        drifted_projection = run_keel(
            anchor_repo,
            "project",
            "--target",
            "codex",
            "--event",
            "resume",
            "--change",
            "demo",
            "--task",
            "1.1",
            "--json",
        )
        drifted_projection_payload = json.loads(drifted_projection.stdout)
        if (
            drifted_projection.returncode != 0
            or drifted_projection_payload.get("status") != "blocked"
            or drifted_projection_payload.get("projection") is not None
        ):
            report("stateless-continuity scenario projected a drifted task anchor.")
            report(
                (drifted_projection.stderr or drifted_projection.stdout).strip()
            )
            return 1

        write_text(
            anchor_repo / "keel/HANDOFF.md",
            "---\n"
            "schema: keel-handoff/v1\n"
            "owner: openspec/changes/demo/tasks.md#1.1\n"
            "action: task-start\n"
            "reason: Handoff anchor fixture\n"
            "---\n",
        )
        drifted_handoff = run_keel(anchor_repo, "context", "--json")
        drifted_handoff_payload = json.loads(drifted_handoff.stdout)
        if (
            drifted_handoff.returncode != 0
            or drifted_handoff_payload.get("status") != "blocked"
            or not any(
                "fingerprint" in reason.lower() or "drift" in reason.lower()
                for reason in drifted_handoff_payload.get("reasons", [])
            )
        ):
            report("stateless-continuity scenario let HANDOFF bypass a drifted anchor.")
            report((drifted_handoff.stderr or drifted_handoff.stdout).strip())
            return 1

        write_text(anchor_path, anchored_tasks)
        matching_handoff = run_keel(anchor_repo, "context", "--json")
        matching_handoff_payload = json.loads(matching_handoff.stdout)
        if (
            matching_handoff.returncode != 0
            or matching_handoff_payload.get("status") != "ready"
            or matching_handoff_payload.get("selection")
            != {"source": "handoff", "change": "demo", "task": "1.1"}
            or matching_handoff_payload.get("nextAction", {}).get("kind") != "task-start"
        ):
            report("stateless-continuity scenario did not resume a matching HANDOFF anchor.")
            report((matching_handoff.stderr or matching_handoff.stdout).strip())
            return 1

    report("stateless-continuity scenario passed.")
    return 0


def validate_memory_rule_reaches_every_repo_scenario() -> int:
    """A fresh installation includes memory guidance within the byte budget."""
    label = "memory-rule-reaches-every-repo:"
    with tempfile.TemporaryDirectory(prefix="keel-memory-416-") as raw:
        base = Path(raw)
        repo = base / "fresh"
        repo.mkdir()
        installed = run_keel(repo, "--install")
        if installed.returncode != 0:
            report(f"{label} keel --install failed: {(installed.stderr or installed.stdout).strip()!r}")
            return 1
        block = extract_managed_block((repo / "AGENTS.md").read_text(encoding="utf-8")) or ""
        if not re.search(r"memory[^\n]*repository cannot answer", block, re.IGNORECASE):
            report(f"{label} the installed bootstrap does not say memory holds only what the repository cannot answer: {block!r}")
            return 1
        if not re.search(r"memory[^\n]*releases?", block, re.IGNORECASE):
            report(f"{label} the installed bootstrap does not name a memory recheck at a release.")
            return 1
        if len(block.encode("utf-8")) > BOOTSTRAP_BLOCK_BYTE_BUDGET:
            report(f"{label} the installed bootstrap is {len(block.encode('utf-8'))} bytes, over the {BOOTSTRAP_BLOCK_BYTE_BUDGET}-byte budget.")
            return 1

    if label.rstrip(":") not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} the scenario registry does not include it.")
        return 1
    report(f"{label.rstrip(':')} scenario passed.")
    return 0


def branches_scratch(base: Path) -> tuple[Path, Path, dict, Path]:
    """Issue #469's branch shapes, each pushed to a bare remote.

    verify's worktree checks out `done-a` (merged into main), `done-b` (merged
    only into the declared trunk `integ`), `wip` (not merged), `kept` (merged,
    kept by declaration) and `busy` (merged, checked out in another worktree);
    rtl's alone checks out `rtl-done` (merged). verify ends on its own branch.
    """
    rtl, verify, env, remote = shift_scratch(base)

    def git(cwd: Path, *args: str) -> str:
        return subprocess.run(["git", *args], cwd=cwd, check=True, capture_output=True, text=True).stdout.strip()

    def branch(cwd: Path, name: str, home: str) -> None:
        git(cwd, "switch", "-q", "-c", name, "main")
        write_text(cwd / f"{name}.txt", f"{name}\n")
        git(cwd, "add", f"{name}.txt")
        git(cwd, "commit", "-q", "-m", name)
        git(cwd, "push", "-q", "-u", "origin", name)
        git(cwd, "switch", "-q", home)

    write_text(verify / "keel" / "config.yaml", "branches:\n  trunk:\n    - integ\n  keep:\n    - kept\n")
    git(verify, "add", "keel/config.yaml")
    git(verify, "commit", "-q", "-m", "declare trunks")
    git(verify, "push", "-q", "origin", "HEAD")
    for name in ("done-a", "done-b", "wip", "kept", "busy"):
        branch(verify, name, "verify")
    branch(rtl, "rtl-done", "main")
    for name in ("done-a", "kept", "busy", "rtl-done"):
        git(rtl, "merge", "-q", "--no-ff", "--no-edit", name)
    git(rtl, "push", "-q", "origin", "main")
    git(rtl, "push", "-q", "origin", "done-b:refs/heads/integ")
    git(rtl, "fetch", "-q", "origin")
    git(rtl, "worktree", "add", "-q", str(base / "busy-tree"), "busy")
    return rtl, verify, env, remote


def all_refs(cwd: Path) -> str:
    return subprocess.run(["git", "for-each-ref", "--format=%(refname) %(objectname)"], cwd=cwd,
                          check=True, capture_output=True, text=True).stdout


def validate_branches_lists_merged_scenario() -> int:
    """Issue #469: a role's merged task branches are listed, with their sha, and nothing is touched.

    kaiwu-ip's branches piled up to 110 on 2026-10-19 because nothing told a
    session which of its branches were merged and unused. `keel branches`
    lists exactly those, on both sides, and fetches and deletes nothing.
    """
    label = "branches-lists-merged:"
    with tempfile.TemporaryDirectory(prefix="keel-branches-469-") as raw:
        base = Path(raw)
        fresh = mailbox_repository(base / "unbound")
        registry_file = fresh / ".git/keel-chat/roles.json"
        empty = run_keel(fresh, "branches", "--role", "verify", "--json")
        assert not registry_file.exists(), "lookup wrote roles.json"
        if empty.returncode:
            report(f"{label} missing role registry: {empty.stderr}")
            return 1
        assert not json.loads(empty.stdout)["branches"]
        write_text(registry_file, "{")
        broken = run_keel(fresh, "branches", "--role", "verify", "--json")
        assert broken.returncode and "roles.json" in broken.stderr
        _rtl, verify, env, _remote = branches_scratch(base)
        before = all_refs(verify)
        listed = run_keel(verify, "branches", "--json", env=env)
        if listed.returncode != 0:
            report(f"{label} keel branches exited {listed.returncode}: {listed.stderr!r}")
            return 1
        try:
            result = json.loads(listed.stdout)
        except json.JSONDecodeError:
            report(f"{label} keel branches --json printed no JSON: {listed.stdout!r}")
            return 1
        got = sorted((b["side"], b["branch"]) for b in result.get("branches", []))
        want = sorted((side, name) for side in ("local", "remote") for name in ("done-a", "done-b"))
        if got != want:
            report(f"{label} keel branches lists {got!r}, not {want!r}.")
            return 1
        for b in result["branches"]:
            if not re.fullmatch(r"[0-9a-f]{40}", b.get("sha", "")):
                report(f"{label} {b['side']} {b['branch']} carries no sha: {b!r}")
                return 1
        trunks = {b["branch"]: b["trunk"] for b in result["branches"]}
        if trunks.get("done-a") != "origin/main" or trunks.get("done-b") != "origin/integ":
            report(f"{label} the trunks named are {trunks!r}, not done-a in origin/main and done-b in origin/integ.")
            return 1
        if all_refs(verify) != before:
            report(f"{label} keel branches changed a ref.")
            return 1
        def git(*args):
            return subprocess.check_output(["git", *args], cwd=_rtl, text=True).strip()
        git("branch", "twin", "done-a")
        git("switch", "-qc", "squashed")
        for item in ("one", "two"):
            write_text(_rtl / item, item)
            git("add", item)
            git("commit", "-qm", item)
        git("switch", "-q", "main")
        git("merge", "--squash", "squashed")
        git("commit", "-qm", "squash")
        git("push", "-q", "origin", "main")
        write_text(base / "busy-tree" / "dirty", "retained")
        before = all_refs(verify)
        review = run_keel(verify, "branches", "inventory", "--json", env=env)
        review.check_returncode()
        data = json.loads(review.stdout)
        rows = {row["branch"]: row for row in data["branches"]}
        assert data["freshness"] == "unverified" and data["openPRs"] == "unknown"
        assert "twin" in rows["done-a"]["sameTip"] and rows["done-a"]["owners"] == ["verify"]
        assert "unknown-owner" in rows["twin"]["reasons"]
        assert rows["squashed"]["localState"]["state"] == "possible-equivalent"
        assert "dirty" in rows["busy"]["reasons"] and "checked-out" in rows["busy"]["reasons"]
        assert "keep" in rows["kept"]["reasons"] and "trunk" in rows["main"]["reasons"]
        assert "same tip" in run_keel(verify, "branches", "inventory", env=env).stdout
        assert all_refs(verify) == before and (base / "busy-tree/dirty").read_text() == "retained"
        finished = fresh / "openspec/changes/demo"
        task = task_contract_fixture(evidence=("M1: check exercised.",)).replace("- [ ]", "- [x]")
        for key, value in (("Status", "pass"), ("Acceptance check", "proven"),
                           ("Scope check", "inside Touch"), ("Findings", "none")):
            task = task.replace(key + ": pending", key + ": " + value)
        write_text(finished / "tasks.md", task + "\n## Expectation Coverage\n\n- E1: review. Covered by: 1.1\n")
        write_text(finished / "proposal.md", "# Proposal\n")
        write_text(finished / "design.md", "## Context\n\nfixture\n")
        write_text(finished / "specs/demo/spec.md", "## ADDED Requirements\n")
        run_keel(fresh, "gate", "task-start", "--change", "demo", "--task", "1.1",
                 "--record", env=env).check_returncode()
        closed = run_keel(fresh, "gate", "change-close", "--change", "demo", "--action", "sync", env=env)
        assert "keel branches inventory" in closed.stdout, closed.stdout

    if label.rstrip(":") not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} the scenario registry does not include it.")
        return 1
    report(f"{label.rstrip(':')} scenario passed.")
    return 0


def validate_branches_prune_under_authorization_scenario() -> int:
    """Issue #469: merged task branches are deleted only under `delete-branch:merged`, with a record.

    Without the declaration nothing is deleted and the command says which one
    would allow it. With it, the role's merged, unused branches go on both
    sides, each recorded with its sha first, and the printed command restores one.
    """
    label = "branches-prune-under-authorization:"
    with tempfile.TemporaryDirectory(prefix="keel-branches-469p-") as raw:
        base = Path(raw)
        rtl, verify, env, remote = branches_scratch(base)

        def heads(where: Path, prefix: str) -> set[str]:
            listed = subprocess.run(["git", "for-each-ref", "--format=%(refname)", prefix], cwd=where,
                                    check=True, capture_output=True, text=True).stdout.split()
            return {ref[len(prefix):] for ref in listed}

        local_before, remote_before = heads(verify, "refs/heads/"), heads(remote, "refs/heads/")
        refused = run_keel(verify, "branches", "prune", env=env)
        if refused.returncode != 3:
            report(f"{label} keel branches prune without delete-branch:merged exited {refused.returncode}, not 3: {refused.stdout!r} {refused.stderr!r}")
            return 1
        if "delete-branch:merged" not in refused.stdout:
            report(f"{label} the refusal does not name delete-branch:merged: {refused.stdout!r}")
            return 1
        if heads(verify, "refs/heads/") != local_before or heads(remote, "refs/heads/") != remote_before:
            report(f"{label} a branch was deleted without the declaration.")
            return 1

        config = verify / "keel" / "config.yaml"
        config.write_text(config.read_text(encoding="utf-8") + "authorize:\n  - delete-branch:merged\n", encoding="utf-8")
        sha = subprocess.run(["git", "rev-parse", "done-a"], cwd=verify, check=True, capture_output=True, text=True).stdout.strip()
        tools = base / "bin-pr"
        real_git = shutil.which("git")
        write_text(tools / "git", f"""#!/bin/sh
if [ "$1 $2" = "remote get-url" ]; then
  echo https://github.com/example/fixture.git
  exit 0
fi
exec "{real_git}" "$@"
""")
        write_text(tools / "gh", """#!/bin/sh
test "$1" = pr || exit 2
test "$2" = list || exit 2
test "$PR_STATE" = unavailable && exit 1
if [ "$PR_STATE" = moved ]; then
  echo '[{"headRefName":"other","baseRefName":"done-b"}]'
  exit 0
fi
echo '[{"headRefName":"done-a","baseRefName":"done-b"}]'
""")
        for tool in tools.iterdir():
            tool.chmod(0o755)
        network = {**env, "PATH": str(tools) + os.pathsep + env["PATH"]}
        failed = run_keel(verify, "branches", "prune", env={**network, "PR_STATE": "unavailable"})
        assert failed.returncode and "pull request" in failed.stderr, "unverified PRs permitted pruning"
        protected = run_keel(verify, "branches", "prune", "--json", env=network)
        assert protected.returncode == 0 and not json.loads(protected.stdout)["deleted"]
        assert heads(verify, "refs/heads/") == local_before and heads(remote, "refs/heads/") == remote_before
        # Move the remote to a different merged tip after the last fetch.
        subprocess.run(["git", "update-ref", "refs/heads/done-a", sha, sha], cwd=remote, check=True)
        newer = subprocess.check_output(["git", "rev-parse", "main"], cwd=rtl, text=True).strip()
        subprocess.run(["git", "update-ref", "refs/heads/done-a", newer, sha], cwd=remote, check=True)
        moved = run_keel(verify, "branches", "prune", "--json", env={**network, "PR_STATE": "moved"})
        assert not json.loads(moved.stdout)["deleted"]
        assert subprocess.check_output(["git", "rev-parse", "done-a"], cwd=remote, text=True).strip() == newer
        subprocess.run(["git", "update-ref", "refs/heads/done-a", sha, newer], cwd=remote, check=True)
        subprocess.run(["git", "fetch", "-q", "origin"], cwd=verify, check=True)
        pruned = run_keel(verify, "branches", "prune", env=env)
        if pruned.returncode != 0:
            report(f"{label} keel branches prune with the declaration exited {pruned.returncode}: {pruned.stdout!r} {pruned.stderr!r}")
            return 1
        again = run_keel(verify, "branches", "prune", "--json", env=env)
        assert again.returncode == 0 and not json.loads(again.stdout)["deleted"]
        gone = {"done-a", "done-b"}
        if heads(verify, "refs/heads/") != local_before - gone:
            report(f"{label} the local branches left are {sorted(heads(verify, 'refs/heads/'))!r}, not all but done-a and done-b.")
            return 1
        if heads(remote, "refs/heads/") != remote_before - gone:
            report(f"{label} the remote branches left are {sorted(heads(remote, 'refs/heads/'))!r}, not all but done-a and done-b.")
            return 1
        ledger = mailbox_common_dir(rtl) / "keel-chat" / "branches" / "deleted.jsonl"
        lines = [json.loads(line) for line in ledger.read_text(encoding="utf-8").splitlines()] if ledger.is_file() else []
        if sorted((l["side"], l["branch"]) for l in lines) != sorted((s, n) for s in ("local", "remote") for n in gone):
            report(f"{label} the record holds {lines!r}, not one line per deletion.")
            return 1
        if not any(l["branch"] == "done-a" and l["side"] == "local" and l["sha"] == sha for l in lines):
            report(f"{label} the record does not hold done-a's sha {sha}: {lines!r}")
            return 1
        restore = next((line.split("restore: ", 1)[1] for line in pruned.stdout.splitlines()
                        if line.startswith("Deleted local done-a") and "restore: " in line), "")
        if restore != f"git branch done-a {sha}":
            report(f"{label} the restore command printed for done-a is {restore!r}: {pruned.stdout!r}")
            return 1
        subprocess.run(restore.split(), cwd=verify, check=True, capture_output=True)
        back = subprocess.run(["git", "rev-parse", "done-a"], cwd=verify, check=True, capture_output=True, text=True).stdout.strip()
        if back != sha:
            report(f"{label} the restore command recreated done-a at {back}, not {sha}.")
            return 1
    if label.rstrip(":") not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} the scenario registry does not include it.")
        return 1
    report(f"{label.rstrip(':')} scenario passed.")
    return 0


def validate_branches_pointed_out_scenario() -> int:
    """Doctor reports merged branches without editing refs."""
    label = "branches-pointed-out:"
    with tempfile.TemporaryDirectory(prefix="keel-branches-469c-") as raw:
        base = Path(raw)
        _rtl, verify, env, _remote = branches_scratch(base)
        before = all_refs(verify)
        doctor = run_keel(verify, "--doctor", env=env).stdout
        line = next((l for l in doctor.splitlines() if l.strip().startswith("branches")), "")
        if "verify" not in line:
            report(f"{label} keel --doctor has no branches line naming verify: {line!r}")
            return 1
        if all_refs(verify) != before:
            report(f"{label} the doctor changed a ref.")
            return 1
    if label.rstrip(":") not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} the scenario registry does not include it.")
        return 1
    report(f"{label.rstrip(':')} scenario passed.")
    return 0
