"""Keel validation: Google Antigravity (AGY) native single-session adapter."""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import socket
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from validation.common import PACKAGE_VERSION, ROOT, report, run_keel


def _agy_hook_env(home: Path) -> dict[str, str]:
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "KEEL_"))}
    env["HOME"] = str(home)
    env["KEEL_CLI"] = f'"{shutil.which("node") or "node"}" "{ROOT / "bin" / "keel.js"}"'
    return env


def _init_git_repo(repo: Path) -> None:
    subprocess.run(["git", "init", "-q", "-b", "main"], cwd=repo, check=True)
    subprocess.run(["git", "config", "user.name", "Keel Test"], cwd=repo, check=True)
    subprocess.run(["git", "config", "user.email", "keel@example.com"], cwd=repo, check=True)


def validate_agy_plugin_package_scenario() -> int:
    plugin_root = ROOT / "plugins" / "keel"
    manifest_path = plugin_root / "plugin.json"
    if not manifest_path.is_file():
        report("agy-plugin-package: missing plugins/keel/plugin.json")
        return 1
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        report(f"agy-plugin-package: invalid JSON in plugins/keel/plugin.json: {exc}")
        return 1
    if manifest.get("name") != "keel":
        report(f"agy-plugin-package: plugin.json name is {manifest.get('name')!r}, expected 'keel'")
        return 1
    if manifest.get("version") != PACKAGE_VERSION:
        report(
            f"agy-plugin-package: plugin.json version is {manifest.get('version')!r}, "
            f"expected {PACKAGE_VERSION!r}"
        )
        return 1

    hooks_path = plugin_root / "hooks.json"
    if not hooks_path.is_file():
        report("agy-plugin-package: missing plugins/keel/hooks.json")
        return 1
    try:
        hooks = json.loads(hooks_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        report(f"agy-plugin-package: invalid JSON in plugins/keel/hooks.json: {exc}")
        return 1
    keel_hook = hooks.get("keel")
    if not isinstance(keel_hook, dict):
        report("agy-plugin-package: hooks.json must declare top-level named hook 'keel'")
        return 1

    session_start = keel_hook.get("SessionStart")
    if not isinstance(session_start, list) or len(session_start) == 0:
        report("agy-plugin-package: hooks.json keel.SessionStart must be a non-empty flat handler list")
        return 1
    ss_handler = session_start[0]
    if not isinstance(ss_handler, dict):
        report("agy-plugin-package: SessionStart handler must be an object")
        return 1
    if "hooks" in ss_handler:
        report("agy-plugin-package: SessionStart must be flat, not grouped with a nested hooks key")
        return 1
    ss_cmd = ss_handler.get("command", "")
    if "./scripts/session-start.js" not in ss_cmd:
        report(f"agy-plugin-package: SessionStart command must use relative ./scripts/session-start.js: {ss_cmd!r}")
        return 1
    if "--host agy" not in ss_cmd:
        report(f"agy-plugin-package: SessionStart command must pass --host agy: {ss_cmd!r}")
        return 1
    ss_mail = [
        h for h in session_start
        if isinstance(h, dict) and "./scripts/agy-mail-hook.js" in str(h.get("command", ""))
    ]
    if len(ss_mail) != 1:
        report(f"agy-plugin-package: SessionStart must declare one agy-mail-hook.js handler: {session_start!r}")
        return 1
    if "session-start" not in str(ss_mail[0].get("command", "")):
        report(f"agy-plugin-package: SessionStart mail handler must pass session-start: {ss_mail[0]!r}")
        return 1

    pre_inv = keel_hook.get("PreInvocation")
    if not isinstance(pre_inv, list) or len(pre_inv) == 0:
        report("agy-plugin-package: hooks.json keel.PreInvocation must be a non-empty flat handler list")
        return 1
    pi_handler = pre_inv[0]
    if not isinstance(pi_handler, dict):
        report("agy-plugin-package: PreInvocation handler must be an object")
        return 1
    if "hooks" in pi_handler:
        report("agy-plugin-package: PreInvocation must be flat, not grouped with a nested hooks key")
        return 1
    pi_cmd = pi_handler.get("command", "")
    if "./scripts/agy-mail-hook.js" not in pi_cmd:
        report(f"agy-plugin-package: PreInvocation command must use relative ./scripts/agy-mail-hook.js: {pi_cmd!r}")
        return 1
    if "pre-invocation" not in pi_cmd:
        report(f"agy-plugin-package: PreInvocation command must pass pre-invocation: {pi_cmd!r}")
        return 1

    pre_tool = keel_hook.get("PreToolUse")
    if not isinstance(pre_tool, list) or len(pre_tool) == 0:
        report("agy-plugin-package: hooks.json keel.PreToolUse must be a non-empty grouped list")
        return 1
    pt_group = pre_tool[0]
    if not isinstance(pt_group, dict):
        report("agy-plugin-package: PreToolUse entry must be an object")
        return 1
    if pt_group.get("matcher") != "edit_file|write_file|run_command":
        report(
            f"agy-plugin-package: PreToolUse matcher is {pt_group.get('matcher')!r}, "
            "expected 'edit_file|write_file|run_command'"
        )
        return 1
    pt_handlers = pt_group.get("hooks")
    if not isinstance(pt_handlers, list) or len(pt_handlers) == 0:
        report("agy-plugin-package: PreToolUse matcher group must declare a non-empty hooks list")
        return 1
    pt_cmd = pt_handlers[0].get("command", "")
    if "./scripts/pretooluse-guard.js" not in pt_cmd:
        report(f"agy-plugin-package: PreToolUse command must use relative ./scripts/pretooluse-guard.js: {pt_cmd!r}")
        return 1
    if "--host agy" not in pt_cmd:
        report(f"agy-plugin-package: PreToolUse command must pass --host agy: {pt_cmd!r}")
        return 1

    for runtime in (".claude-plugin", ".codex-plugin"):
        other = plugin_root / runtime / "plugin.json"
        if not other.is_file():
            report(f"agy-plugin-package: co-located manifest missing: plugins/keel/{runtime}/plugin.json")
            return 1

    with tempfile.TemporaryDirectory(prefix="keel-agy-bump-") as raw:
        scratch = Path(raw)
        for relative in (
            "package.json",
            "npm-shrinkwrap.json",
            ".claude-plugin/marketplace.json",
            ".claude-plugin/plugin.json",
            "plugins/keel/plugin.json",
            "plugins/keel/.claude-plugin/plugin.json",
            "plugins/keel/.codex-plugin/plugin.json",
            "scripts/bump_version.js",
            "scripts/validation/common.py",
            "AGENTS.md",
            "keel/CHANGELOG.md",
        ):
            (scratch / relative).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(ROOT / relative, scratch / relative)
        bumped = subprocess.run(
            ["node", str(scratch / "scripts/bump_version.js"), "99.0.0"],
            cwd=scratch,
            capture_output=True,
            text=True,
            check=False,
        )
        if bumped.returncode != 0:
            report(f"agy-plugin-package: bump_version.js failed: {(bumped.stderr or bumped.stdout).strip()}")
            return 1
        bumped_manifest = json.loads((scratch / "plugins/keel/plugin.json").read_text(encoding="utf-8"))
        if bumped_manifest.get("version") != "99.0.0":
            report(
                "agy-plugin-package: bump_version.js did not update plugins/keel/plugin.json "
                f"(got {bumped_manifest.get('version')!r})"
            )
            return 1

    agy_bin = shutil.which("agy")
    if agy_bin:
        validated = subprocess.run(
            [agy_bin, "plugin", "validate", "--json", str(plugin_root)],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
            timeout=60,
        )
        if validated.returncode != 0:
            report(f"agy-plugin-package: `agy plugin validate` exited {validated.returncode}: {(validated.stdout + validated.stderr).strip()[:400]}")
            return 1
        try:
            v_payload = json.loads(validated.stdout)
        except json.JSONDecodeError as exc:
            report(f"agy-plugin-package: `agy plugin validate --json` emitted invalid JSON: {exc}")
            return 1
        err_findings = [f for f in (v_payload.get("findings") or []) if f.get("severity") == "error"]
        if err_findings:
            report(f"agy-plugin-package: `agy plugin validate` reported errors: {err_findings!r}")
            return 1
        skills_count = (v_payload.get("components") or {}).get("skills")
        if skills_count != 10:
            report(f"agy-plugin-package: `agy plugin validate` reported skills={skills_count!r}, expected 10")
            return 1

    print("agy-plugin-package scenario passed.")
    return 0


def validate_agy_session_start_scenario() -> int:
    script = ROOT / "plugins" / "keel" / "scripts" / "session-start.js"
    with tempfile.TemporaryDirectory(prefix="keel-agy-ss-") as raw:
        base = Path(raw).resolve()
        repo = base / "repo"
        repo.mkdir()
        _init_git_repo(repo)
        (repo / "openspec" / "changes").mkdir(parents=True)
        (repo / "AGENTS.md").write_text(
            f"# Protocol\n<!-- keel:start version={PACKAGE_VERSION} -->\n<!-- keel:end -->\n",
            encoding="utf-8",
        )
        env = _agy_hook_env(base)

        agy_event = {
            "conversationId": "conv-agy-1",
            "workspacePaths": [str(repo)],
            "transcriptPath": str(base / "transcript.jsonl"),
            "artifactDirectoryPath": str(base / "artifacts"),
            "modelName": "gemini-4",
            "hookEventName": "SessionStart",
            "cwd": str(repo),
        }

        # 1) Explicit --host agy invocation
        res = subprocess.run(
            ["node", str(script), "--host", "agy"],
            input=json.dumps(agy_event),
            capture_output=True,
            text=True,
            env=env,
            check=False,
        )
        if res.returncode != 0:
            report(f"agy-session-start: --host agy exited {res.returncode}: {res.stderr.strip()}")
            return 1
        try:
            payload = json.loads(res.stdout)
        except json.JSONDecodeError as exc:
            report(f"agy-session-start: stdout is not valid JSON: {exc}; raw={res.stdout!r}")
            return 1
        if "hookSpecificOutput" in payload:
            report("agy-session-start: AGY output must not emit Claude hookSpecificOutput")
            return 1
        steps = payload.get("injectSteps")
        if not isinstance(steps, list):
            report(f"agy-session-start: missing injectSteps list in {payload!r}")
            return 1
        if len(steps) != 1:
            report(f"agy-session-start: expected 1 injectStep, got {len(steps)}")
            return 1
        sys_msg = steps[0].get("systemMessage")
        if not isinstance(sys_msg, dict):
            report(f"agy-session-start: injectSteps[0].systemMessage must be an object: {steps[0]!r}")
            return 1
        if "metadata" in sys_msg:
            report("agy-session-start: AGY SessionStart must not include metadata key (silently dropped on agy 1.5.20)")
            return 1
        body = sys_msg.get("systemMessage", "")
        if "Keel session projection" not in body:
            report(f"agy-session-start: injected message lacks projection header: {body!r}")
            return 1

        # 2) Auto-detected camelCase stdin without --host flag
        res_auto = subprocess.run(
            ["node", str(script)],
            input=json.dumps(agy_event),
            capture_output=True,
            text=True,
            env=env,
            check=False,
        )
        if res_auto.returncode != 0:
            report(f"agy-session-start: auto-detect exited {res_auto.returncode}: {res_auto.stderr.strip()}")
            return 1
        auto_payload = json.loads(res_auto.stdout)
        if not isinstance(auto_payload.get("injectSteps"), list):
            report(f"agy-session-start: camelCase stdin without --host did not emit injectSteps: {auto_payload!r}")
            return 1

        # 3) Root plugin.json version mismatch detection on AGY copy
        plugin_copy = base / "plugin-copy"
        shutil.copytree(ROOT / "plugins" / "keel", plugin_copy)
        m_path = plugin_copy / "plugin.json"
        m_data = json.loads(m_path.read_text(encoding="utf-8"))
        m_data["version"] = "5.0.0"
        m_path.write_text(json.dumps(m_data), encoding="utf-8")
        res_drift = subprocess.run(
            ["node", str(plugin_copy / "scripts" / "session-start.js"), "--host", "agy"],
            input=json.dumps(agy_event),
            capture_output=True,
            text=True,
            env=env,
            check=False,
        )
        if res_drift.returncode != 0:
            report(f"agy-session-start: drift probe exited {res_drift.returncode}")
            return 1
        drift_body = json.loads(res_drift.stdout)["injectSteps"][0]["systemMessage"]["systemMessage"]
        if "plugin 5.0.0" not in drift_body:
            report(f"agy-session-start: AGY did not read root plugin.json version 5.0.0: {drift_body!r}")
            return 1
        if "claude plugin update" in drift_body:
            report(f"agy-session-start: AGY drift message must not recommend claude plugin update: {drift_body!r}")
            return 1
        if "/reload-plugins" in drift_body:
            report(f"agy-session-start: AGY drift message must not mention Claude /reload-plugins: {drift_body!r}")
            return 1
        if "at the next session start" not in drift_body:
            report(f"agy-session-start: AGY drift message missing next session start guidance: {drift_body!r}")
            return 1

        # 3b) AGY workspacePaths fallback when event.cwd is absent (hook runs in plugin dir)
        ws_event = {
            "conversationId": "conv-agy-ws",
            "workspacePaths": [str(repo)],
            "hookEventName": "SessionStart",
        }
        res_ws = subprocess.run(
            ["node", str(plugin_copy / "scripts" / "session-start.js"), "--host", "agy"],
            input=json.dumps(ws_event),
            capture_output=True,
            text=True,
            env=env,
            cwd=str(plugin_copy),
            check=False,
        )
        if res_ws.returncode != 0:
            report(f"agy-session-start: workspacePaths fallback exited {res_ws.returncode}: {res_ws.stderr.strip()}")
            return 1
        if not res_ws.stdout.strip():
            report("agy-session-start: workspacePaths fallback emitted empty stdout when event.cwd was absent")
            return 1
        ws_body = json.loads(res_ws.stdout)["injectSteps"][0]["systemMessage"]["systemMessage"]
        if "Keel session projection" not in ws_body:
            report(f"agy-session-start: workspacePaths fallback lacked projection header: {ws_body!r}")
            return 1

        # 4) Claude stdin still emits hookSpecificOutput and reads .claude-plugin remedy
        claude_copy = base / "claude-copy"
        shutil.copytree(ROOT / "plugins" / "keel", claude_copy)
        cm_path = claude_copy / ".claude-plugin" / "plugin.json"
        cm_data = json.loads(cm_path.read_text(encoding="utf-8"))
        cm_data["version"] = "5.0.0"
        cm_path.write_text(json.dumps(cm_data), encoding="utf-8")
        claude_event = {"session_id": "sess-1", "cwd": str(repo), "source": "startup"}
        res_claude = subprocess.run(
            ["node", str(claude_copy / "scripts" / "session-start.js")],
            input=json.dumps(claude_event),
            capture_output=True,
            text=True,
            env=env,
            check=False,
        )
        if res_claude.returncode != 0:
            report(f"agy-session-start: Claude regression exited {res_claude.returncode}")
            return 1
        c_payload = json.loads(res_claude.stdout)
        hso = c_payload.get("hookSpecificOutput")
        if not isinstance(hso, dict):
            report(f"agy-session-start: Claude output missing hookSpecificOutput: {c_payload!r}")
            return 1
        if "`claude plugin update`" not in hso.get("additionalContext", ""):
            report(f"agy-session-start: Claude lost its update remedy: {hso!r}")
            return 1
        if "/reload-plugins" not in hso.get("additionalContext", ""):
            report(f"agy-session-start: Claude lost its /reload-plugins guidance: {hso!r}")
            return 1

    print("agy-session-start scenario passed.")
    return 0


def validate_agy_pretooluse_guard_scenario() -> int:
    script = ROOT / "plugins" / "keel" / "scripts" / "pretooluse-guard.js"
    with tempfile.TemporaryDirectory(prefix="keel-agy-ptu-") as raw:
        base = Path(raw).resolve()
        repo = base / "repo"
        repo.mkdir()
        _init_git_repo(repo)
        (repo / "src").mkdir()
        (repo / "src" / "allowed.txt").write_text("a\n", encoding="utf-8")
        (repo / "src" / "blocked.txt").write_text("b\n", encoding="utf-8")
        (repo / "keel").mkdir()
        (repo / "keel" / "config.yaml").write_text(
            "authorize:\n"
            "  - push:agy/*\n"
            "  - push-protected:main\n",
            encoding="utf-8",
        )
        change_dir = repo / "openspec" / "changes" / "demo"
        (change_dir / "specs" / "demo-cap").mkdir(parents=True)
        (change_dir / "proposal.md").write_text("# Proposal\n\n## Why\nDemo.\n\n## What Changes\n- Demo.\n", encoding="utf-8")
        (change_dir / "design.md").write_text("# Design\n", encoding="utf-8")
        (change_dir / "specs" / "demo-cap" / "spec.md").write_text(
            "## ADDED Requirements\n\n### Requirement: Demo\nDemo MUST work.\n\n"
            "#### Scenario: Demo works\n- **WHEN** tested\n- **THEN** it works\n",
            encoding="utf-8",
        )
        (change_dir / "tasks.md").write_text(
            "# Tasks\n\n## 1. Demo\n\n- [ ] 1.1 Demo task\n"
            "  - Covers:\n    - demo-cap / Demo / Demo works\n"
            "  - Touch:\n    - src/allowed.txt\n"
            "  - Verify:\n    - Strategy: evidence-first\n    - Reason: test fixture\n    - M1: true\n"
            "  - Evidence:\n    - Contract: pending\n    - M1: pending\n"
            "    - Review:\n      - Status: pending\n      - Acceptance check: pending\n"
            "      - Scope check: pending\n      - Findings: pending\n"
            "    - Blocker: none\n    - Reauthorizations: none\n\n"
            "## Invalidates\n\n- None.\n\n## Expectation Coverage\n\n- None.\n",
            encoding="utf-8",
        )
        subprocess.run(["git", "add", "-A"], cwd=repo, check=True)
        subprocess.run(["git", "commit", "-q", "-m", "init"], cwd=repo, check=True)

        # Verify runGate task-start with target: "agy" writes keel/guard.json by default and skips with --no-guard
        gate_js = (
            'const { runGate } = require(process.argv[1]);'
            'const r1 = runGate(process.argv[2], "task-start", { change: "demo", task: "1.1", target: "agy", noGuard: true });'
            'const fs = require("fs"); const path = require("path");'
            'const existsAfterNoGuard = fs.existsSync(path.join(process.argv[2], "keel", "guard.json"));'
            'const r2 = runGate(process.argv[2], "task-start", { change: "demo", task: "1.1", target: "agy", noGuard: false });'
            'const existsAfterDefault = fs.existsSync(path.join(process.argv[2], "keel", "guard.json"));'
            'console.log(JSON.stringify({ s1: r1.status, existsAfterNoGuard, s2: r2.status, existsAfterDefault }));'
        )
        gate_res = subprocess.run(
            ["node", "-e", gate_js, str(ROOT / "src" / "core" / "gates.js"), str(repo)],
            capture_output=True,
            text=True,
            check=False,
        )
        if gate_res.returncode != 0:
            report(f"agy-pretooluse-guard: gateTaskStart probe failed: {gate_res.stderr.strip()}")
            return 1
        gate_data = json.loads(gate_res.stdout)
        if gate_data.get("s1") != "pass":
            report(f"agy-pretooluse-guard: task-start --no-guard did not pass: {gate_data!r}")
            return 1
        if gate_data.get("existsAfterNoGuard") is not False:
            report("agy-pretooluse-guard: task-start --target agy --no-guard must not write keel/guard.json")
            return 1
        if gate_data.get("s2") != "pass":
            report(f"agy-pretooluse-guard: task-start default did not pass: {gate_data!r}")
            return 1
        if gate_data.get("existsAfterDefault") is not True:
            report("agy-pretooluse-guard: task-start --target agy must write keel/guard.json by default")
            return 1

        env = _agy_hook_env(base)

        def call_guard(tool_name: str, args: dict, explicit_flag: bool = True) -> subprocess.CompletedProcess:
            cmd = ["node", str(script)]
            if explicit_flag:
                cmd.extend(["--host", "agy"])
            ev = {
                "conversationId": "conv-agy-2",
                "cwd": str(repo),
                "hookEventName": "PreToolUse",
                "stepIdx": 2,
                "toolCall": {"id": "call-1", "name": tool_name, "args": args},
            }
            return subprocess.run(cmd, input=json.dumps(ev), capture_output=True, text=True, env=env, check=False)

        # 1) edit_file & write_file outside Touch -> deny
        for tool in ("edit_file", "write_file"):
            r = call_guard(tool, {"Path": str(repo / "src" / "blocked.txt")})
            if r.returncode != 0:
                report(f"agy-pretooluse-guard: {tool} outside Touch exited {r.returncode}")
                return 1
            if not r.stdout.strip():
                report(f"agy-pretooluse-guard: {tool} outside Touch returned empty stdout instead of deny")
                return 1
            d = json.loads(r.stdout)
            if d.get("decision") != "deny":
                report(f"agy-pretooluse-guard: {tool} outside Touch expected decision deny, got {d!r}")
                return 1
            if "hookSpecificOutput" in d:
                report(f"agy-pretooluse-guard: {tool} AGY response must be top-level decision, not hookSpecificOutput")
                return 1

        # 2) edit_file inside Touch, record layer, and outside repo -> empty stdout (pass-through)
        for label, target_path in (
            ("inside Touch", repo / "src" / "allowed.txt"),
            ("record layer", change_dir / "tasks.md"),
            ("outside repo", base / "scratch.txt"),
        ):
            r = call_guard("write_file", {"Path": str(target_path)})
            if r.returncode != 0:
                report(f"agy-pretooluse-guard: {label} exited {r.returncode}")
                return 1
            if r.stdout.strip() != "":
                report(f"agy-pretooluse-guard: {label} must emit empty stdout on pass-through, got {r.stdout!r}")
                return 1

        # 3) run_command unauthorized branch -> deny
        r_unauth = call_guard("run_command", {"CommandLine": "git push origin feature/bad"}, explicit_flag=False)
        if r_unauth.returncode != 0:
            report(f"agy-pretooluse-guard: unauthorized push exited {r_unauth.returncode}")
            return 1
        d_unauth = json.loads(r_unauth.stdout or "{}")
        if d_unauth.get("decision") != "deny":
            report(f"agy-pretooluse-guard: unauthorized push expected decision deny, got {r_unauth.stdout!r}")
            return 1

        # 4) run_command push-protected branch -> force_ask
        r_prot = call_guard("run_command", {"CommandLine": "git push origin main"})
        if r_prot.returncode != 0:
            report(f"agy-pretooluse-guard: protected push exited {r_prot.returncode}")
            return 1
        d_prot = json.loads(r_prot.stdout or "{}")
        if d_prot.get("decision") != "force_ask":
            report(f"agy-pretooluse-guard: push-protected expected decision force_ask, got {r_prot.stdout!r}")
            return 1

        # 5) run_command authorized branch & non-push command -> empty stdout
        for label, cmdline in (
            ("authorized push", "git push origin agy/ok"),
            ("non-push command", "echo hello"),
        ):
            r_ok = call_guard("run_command", {"CommandLine": cmdline})
            if r_ok.returncode != 0:
                report(f"agy-pretooluse-guard: {label} exited {r_ok.returncode}")
                return 1
            if r_ok.stdout.strip() != "":
                report(f"agy-pretooluse-guard: {label} must emit empty stdout, got {r_ok.stdout!r}")
                return 1

    print("agy-pretooluse-guard scenario passed.")
    return 0


def _agy_cli_env(home: Path, agy_config: Path | None = None, bin_dir: Path | None = None) -> dict[str, str]:
    env = {k: v for k, v in os.environ.items() if not k.startswith(("CLAUDE", "KEEL_"))}
    env["HOME"] = str(home)
    env["CODEX_HOME"] = str(home / "codex-home")
    if agy_config is not None:
        env["KEEL_AGY_CONFIG_DIR"] = str(agy_config)
    if bin_dir is not None:
        env["PATH"] = f"{bin_dir}{os.pathsep}{env.get('PATH', '')}"
    return env


def validate_agy_capabilities_project_scenario() -> int:
    with tempfile.TemporaryDirectory(prefix="keel-agy-cap-") as raw:
        base = Path(raw).resolve()
        repo = base / "repo"
        repo.mkdir()
        env = _agy_cli_env(base, base / "agy-cfg")

        cap = run_keel(repo, "capabilities", "--target", "agy", "--json", env=env)
        if cap.returncode != 0:
            report(f"agy-capabilities-project: capabilities exited {cap.returncode}: {(cap.stderr or cap.stdout).strip()}")
            return 1
        payload = json.loads(cap.stdout)
        if payload.get("target") != "agy":
            report(f"agy-capabilities-project: target is {payload.get('target')!r}, expected 'agy'")
            return 1
        caps = payload.get("capabilities", {})
        if len(caps) != 6:
            report(f"agy-capabilities-project: expected 6 capabilities, got {sorted(caps)}")
            return 1
        not_manual = [name for name, item in caps.items() if item.get("level") != "manual"]
        if not_manual:
            report(f"agy-capabilities-project: core capabilities must stay manual: {not_manual}")
            return 1
        guard = payload.get("guard", {})
        if guard.get("enforcement", {}).get("level") != "advisory":
            report(f"agy-capabilities-project: guard.enforcement must be advisory, got {guard!r}")
            return 1
        boundary_ev = guard.get("boundary", {}).get("evidence", "")
        for tool_name in ("edit_file", "write_file", "run_command"):
            if tool_name not in boundary_ev:
                report(f"agy-capabilities-project: guard.boundary evidence missing {tool_name!r}: {boundary_ev!r}")
                return 1
        comp = payload.get("compaction", {})
        if comp.get("postCompactReinjection", {}).get("level") != "manual":
            report(f"agy-capabilities-project: compaction must stay manual, got {comp!r}")
            return 1

        plain = run_keel(repo, "capabilities", "--target", "agy", env=env)
        if plain.returncode != 0:
            report(f"agy-capabilities-project: plain capabilities exited {plain.returncode}")
            return 1
        if "Target capabilities (agy):" not in plain.stdout:
            report(f"agy-capabilities-project: plain capabilities missing header: {plain.stdout!r}")
            return 1

        # Projection structure matches codex
        _init_git_repo(repo)
        init = run_keel(repo, "--init", "--target", "codex", env=env)
        if init.returncode != 0:
            report(f"agy-capabilities-project: codex init failed: {(init.stderr or init.stdout).strip()}")
            return 1
        proj_agy = run_keel(repo, "project", "--target", "agy", "--event", "startup", "--json", env=env)
        if proj_agy.returncode != 0:
            report(f"agy-capabilities-project: project agy exited {proj_agy.returncode}: {(proj_agy.stderr or proj_agy.stdout).strip()}")
            return 1
        proj_codex = run_keel(repo, "project", "--target", "codex", "--event", "startup", "--json", env=env)
        if proj_codex.returncode != 0:
            report(f"agy-capabilities-project: project codex exited {proj_codex.returncode}")
            return 1
        agy_data = json.loads(proj_agy.stdout)
        codex_data = json.loads(proj_codex.stdout)
        if set(agy_data) != set(codex_data):
            report(f"agy-capabilities-project: project keys differ: agy={sorted(agy_data)} codex={sorted(codex_data)}")
            return 1
        if agy_data.get("target") != "agy":
            report(f"agy-capabilities-project: project target is {agy_data.get('target')!r}, expected 'agy'")
            return 1

    print("agy-capabilities-project scenario passed.")
    return 0


def validate_agy_init_doctor_update_scenario() -> int:
    with tempfile.TemporaryDirectory(prefix="keel-agy-init-") as raw:
        base = Path(raw).resolve()
        repo = base / "repo"
        repo.mkdir()
        _init_git_repo(repo)
        agy_cfg = base / "agy-config"
        agy_cfg.mkdir()

        # PATH with node/git/python3 but no agy binary
        clean_bin = base / "clean-bin"
        clean_bin.mkdir()
        for tool in ("node", "git", "python3", "sh"):
            found = shutil.which(tool)
            if found:
                (clean_bin / tool).symlink_to(found)
        env_no_agy = _agy_cli_env(base, agy_cfg)
        env_no_agy["PATH"] = str(clean_bin)

        # 1) Direct install_to_repo.py --target agy works
        direct_repo = base / "direct-repo"
        direct_repo.mkdir()
        direct = subprocess.run(
            ["python3", str(ROOT / "scripts" / "install_to_repo.py"), str(direct_repo), "--target", "agy"],
            capture_output=True,
            text=True,
            check=False,
        )
        if direct.returncode != 0:
            report(f"agy-init-doctor-update: install_to_repo.py --target agy exited {direct.returncode}: {(direct.stderr or direct.stdout).strip()}")
            return 1
        if not (direct_repo / "AGENTS.md").is_file():
            report("agy-init-doctor-update: install_to_repo.py --target agy did not write AGENTS.md")
            return 1

        # 2) keel --init --target agy, --check, --doctor (missing agy CLI and absent plugins.json)
        init = run_keel(repo, "--init", "--target", "agy", env=env_no_agy)
        if init.returncode != 0:
            report(f"agy-init-doctor-update: --init --target agy exited {init.returncode}: {(init.stderr or init.stdout).strip()}")
            return 1
        if not (repo / "AGENTS.md").is_file():
            report("agy-init-doctor-update: --init --target agy did not create AGENTS.md")
            return 1
        if not (repo / ".agents" / "skills" / "openspec-apply-change" / "SKILL.md").is_file():
            report("agy-init-doctor-update: --init --target agy did not create .agents/skills/openspec-apply-change/SKILL.md")
            return 1
        if (repo / ".claude").exists():
            report("agy-init-doctor-update: --init --target agy must not create .claude/")
            return 1

        chk = run_keel(repo, "--check", "--target", "agy", env=env_no_agy)
        if chk.returncode != 0:
            report(f"agy-init-doctor-update: --check --target agy exited {chk.returncode}: {(chk.stderr or chk.stdout).strip()}")
            return 1

        doc_absent = run_keel(repo, "--doctor", "--target", "agy", env=env_no_agy)
        if doc_absent.returncode != 0:
            report(f"agy-init-doctor-update: --doctor --target agy without agy CLI exited {doc_absent.returncode}")
            return 1
        if "Target capabilities (agy):" not in doc_absent.stdout:
            report(f"agy-init-doctor-update: doctor missing 'Target capabilities (agy):': {doc_absent.stdout!r}")
            return 1
        if "AGY CLI: not found" not in doc_absent.stdout:
            report(f"agy-init-doctor-update: doctor missing 'AGY CLI: not found': {doc_absent.stdout!r}")
            return 1
        if "AGY plugin config: not found" not in doc_absent.stdout:
            report(f"agy-init-doctor-update: doctor missing 'AGY plugin config: not found': {doc_absent.stdout!r}")
            return 1

        # 3) Configure stub agy CLI, plugins.json mounting keel, disabled config.json, and workspace .agents/plugins
        stub_bin = base / "stub-bin"
        stub_bin.mkdir()
        for tool in ("node", "git", "python3", "sh"):
            found = shutil.which(tool)
            if found:
                (stub_bin / tool).symlink_to(found)
        stub_agy = stub_bin / "agy"
        stub_agy.write_text("#!/bin/sh\nif [ \"$1\" = \"--version\" ]; then echo '1.5.20'; exit 0; fi\nexit 0\n", encoding="utf-8")
        stub_agy.chmod(0o755)
        plugins_json = agy_cfg / "plugins.json"
        plugins_json_content = json.dumps({"entries": [{"path": str(ROOT / "plugins")}]}) + "\n"
        plugins_json.write_text(plugins_json_content, encoding="utf-8")
        config_json = agy_cfg / "config.json"
        config_json.write_text(json.dumps({"plugins": {"keel": {"enabled": False}}}) + "\n", encoding="utf-8")
        (repo / ".agents" / "plugins" / "keel").mkdir(parents=True)
        (repo / ".agents" / "plugins" / "keel" / "plugin.json").write_text('{"name":"keel"}\n', encoding="utf-8")

        env_stub = _agy_cli_env(base, agy_cfg)
        env_stub["PATH"] = str(stub_bin)
        doc_present = run_keel(repo, "--doctor", "--target", "agy", env=env_stub)
        if doc_present.returncode != 0:
            report(f"agy-init-doctor-update: --doctor --target agy with stub exited {doc_present.returncode}")
            return 1
        if "AGY CLI: ok - 1.5.20" not in doc_present.stdout:
            report(f"agy-init-doctor-update: doctor missing stub AGY CLI version: {doc_present.stdout!r}")
            return 1
        if "plugins.json" not in doc_present.stdout:
            report(f"agy-init-doctor-update: doctor did not mention plugins.json: {doc_present.stdout!r}")
            return 1
        if ".agents/plugins" not in doc_present.stdout:
            report(f"agy-init-doctor-update: doctor did not mention .agents/plugins: {doc_present.stdout!r}")
            return 1
        if "disabled" not in doc_present.stdout:
            report(f"agy-init-doctor-update: doctor did not report disabled keel entry from config.json: {doc_present.stdout!r}")
            return 1
        if "OpenSpec action skills: ok - 5/5 under .agents/skills" not in doc_present.stdout:
            report(f"agy-init-doctor-update: fresh AGY doctor did not report 5/5 under .agents/skills: {doc_present.stdout!r}")
            return 1
        if "Codex's workflows" in doc_present.stdout:
            report(f"agy-init-doctor-update: fresh AGY doctor leaked Codex's workflows wording: {doc_present.stdout!r}")
            return 1
        if "--target codex" in doc_present.stdout:
            report(f"agy-init-doctor-update: fresh AGY doctor leaked --target codex: {doc_present.stdout!r}")
            return 1

        # 3b) Legacy OpenSpec 1.6 repo (.codex/skills only, no .agents/skills): AGY must report missing honestly without Codex prompts leakage
        legacy_repo = base / "legacy-repo"
        legacy_repo.mkdir()
        (legacy_repo / "AGENTS.md").write_text("<!-- keel:start version=5.0.0 -->\n# legacy\n<!-- keel:end -->\n", encoding="utf-8")
        (legacy_repo / "keel").mkdir()
        (legacy_repo / "openspec" / "schemas" / "keel-spec-driven").mkdir(parents=True)
        for skill in ("openspec-propose", "openspec-explore", "openspec-apply-change", "openspec-archive-change", "openspec-sync-specs"):
            sdir = legacy_repo / ".codex" / "skills" / skill
            sdir.mkdir(parents=True)
            (sdir / "SKILL.md").write_text(f"---\nname: {skill}\n---\n", encoding="utf-8")
        doc_legacy = run_keel(legacy_repo, "--doctor", "--target", "agy", env=env_stub)
        if doc_legacy.returncode != 0:
            report(f"agy-init-doctor-update: legacy repo doctor exited {doc_legacy.returncode}: {(doc_legacy.stderr or doc_legacy.stdout).strip()}")
            return 1
        if "OpenSpec action skills: missing" not in doc_legacy.stdout:
            report(f"agy-init-doctor-update: legacy repo AGY doctor must report OpenSpec action skills missing: {doc_legacy.stdout!r}")
            return 1
        if ".agents/skills" not in doc_legacy.stdout:
            report(f"agy-init-doctor-update: legacy repo AGY doctor did not check .agents/skills: {doc_legacy.stdout!r}")
            return 1
        if "OpenSpec action skills: ok - 5/5 under .codex/skills" in doc_legacy.stdout:
            report(f"agy-init-doctor-update: legacy repo AGY doctor falsely reported .codex/skills as ok: {doc_legacy.stdout!r}")
            return 1
        if ".codex/skills" not in doc_legacy.stdout:
            report(f"agy-init-doctor-update: legacy repo AGY doctor did not mention legacy .codex/skills: {doc_legacy.stdout!r}")
            return 1
        if "AGY does not read" not in doc_legacy.stdout:
            report(f"agy-init-doctor-update: legacy repo AGY doctor did not explain AGY does not read .codex/skills: {doc_legacy.stdout!r}")
            return 1
        if "prompts" in doc_legacy.stdout:
            report(f"agy-init-doctor-update: legacy repo AGY doctor leaked Codex prompts check: {doc_legacy.stdout!r}")
            return 1
        if "--target codex" in doc_legacy.stdout:
            report(f"agy-init-doctor-update: legacy repo AGY doctor leaked --target codex: {doc_legacy.stdout!r}")
            return 1
        if "--target agy" not in doc_legacy.stdout:
            report(f"agy-init-doctor-update: legacy repo AGY doctor missing --target agy remedy: {doc_legacy.stdout!r}")
            return 1

        # 4) --uninstall --target agy --dry-run states shared surface and keeps .claude untouched
        init_claude = run_keel(repo, "--init", "--target", "claude", env=env_stub)
        if init_claude.returncode != 0:
            report(f"agy-init-doctor-update: claude init failed: {init_claude.stderr.strip()}")
            return 1
        uninst = run_keel(repo, "--uninstall", "--target", "agy", "--dry-run", env=env_stub)
        if uninst.returncode != 0:
            report(f"agy-init-doctor-update: --uninstall --target agy --dry-run exited {uninst.returncode}")
            return 1
        if "shared with Codex" not in uninst.stdout:
            report(f"agy-init-doctor-update: uninstall plan missing shared-surface note: {uninst.stdout!r}")
            return 1

        # 5) keel gate task-start --target agy via CLI writes keel/guard.json by default
        cdir = repo / "openspec" / "changes" / "cli-demo"
        (cdir / "specs" / "cli-cap").mkdir(parents=True)
        (cdir / "proposal.md").write_text("# Proposal\n\n## Why\nDemo.\n\n## What Changes\n- Demo.\n", encoding="utf-8")
        (cdir / "design.md").write_text("# Design\n", encoding="utf-8")
        (cdir / "specs" / "cli-cap" / "spec.md").write_text(
            "## ADDED Requirements\n\n### Requirement: CliDemo\nCliDemo MUST work.\n\n"
            "#### Scenario: CliDemo works\n- **WHEN** run\n- **THEN** ok\n",
            encoding="utf-8",
        )
        (cdir / "tasks.md").write_text(
            "# Tasks\n\n## 1. Demo\n\n- [ ] 1.1 Demo\n"
            "  - Covers:\n    - cli-cap / CliDemo / CliDemo works\n"
            "  - Touch:\n    - AGENTS.md\n"
            "  - Verify:\n    - Strategy: evidence-first\n    - Reason: test fixture\n    - M1: true\n"
            "  - Evidence:\n    - Contract: pending\n    - M1: pending\n"
            "    - Review:\n      - Status: pending\n      - Acceptance check: pending\n      - Scope check: pending\n      - Findings: pending\n"
            "    - Blocker: none\n    - Reauthorizations: none\n\n"
            "## Invalidates\n\n- None.\n\n## Expectation Coverage\n\n- None.\n",
            encoding="utf-8",
        )
        gate_cli = run_keel(repo, "gate", "task-start", "--change", "cli-demo", "--task", "1.1", "--target", "agy", "--json", env=env_stub)
        if gate_cli.returncode != 0:
            report(f"agy-init-doctor-update: CLI gate task-start --target agy failed: {(gate_cli.stderr or gate_cli.stdout).strip()}")
            return 1
        if not (repo / "keel" / "guard.json").is_file():
            report("agy-init-doctor-update: CLI gate task-start --target agy did not write keel/guard.json")
            return 1

        # 6) keel --update rejects --target agy, and without --target emits read-only AGY notice without modifying agy_cfg
        upd_bad = run_keel(repo, "--update", "--target", "agy", env=env_stub)
        if upd_bad.returncode == 0:
            report("agy-init-doctor-update: keel --update --target agy must exit non-zero")
            return 1
        if "does not accept --target" not in upd_bad.stderr:
            report(f"agy-init-doctor-update: keel --update --target agy wrong error: {upd_bad.stderr!r}")
            return 1

        upd_env = dict(env_stub)
        upd_env["KEEL_UPDATE_NPM"] = str(stub_bin / "npm")
        upd_env["KEEL_UPDATE_CLAUDE"] = str(stub_bin / "missing-claude")
        upd_env["KEEL_UPDATE_CODEX"] = str(stub_bin / "missing-codex")
        stub_npm = stub_bin / "npm"
        stub_npm.write_text(
            "#!/bin/sh\n"
            "if [ \"$1\" = \"pack\" ]; then\n"
            "  dest=\"\"\n"
            "  while [ $# -gt 0 ]; do\n"
            "    if [ \"$1\" = \"--pack-destination\" ]; then shift; dest=\"$1\"; fi\n"
            "    shift\n"
            "  done\n"
            "  if [ -n \"$dest\" ]; then : > \"$dest/keel-0.0.0.tgz\"; fi\n"
            "fi\n"
            "exit 0\n",
            encoding="utf-8",
        )
        stub_npm.chmod(0o755)
        upd_ok = run_keel(repo, "--update", env=upd_env)
        if upd_ok.returncode != 0:
            report(f"agy-init-doctor-update: keel --update exited {upd_ok.returncode}: {(upd_ok.stderr or upd_ok.stdout).strip()}")
            return 1
        if "agy plugin" not in upd_ok.stdout:
            report(f"agy-init-doctor-update: keel --update missing read-only agy plugin notice: {upd_ok.stdout!r}")
            return 1
        if plugins_json.read_text(encoding="utf-8") != plugins_json_content:
            report("agy-init-doctor-update: keel --update mutated KEEL_AGY_CONFIG_DIR/plugins.json")
            return 1

    print("agy-init-doctor-update scenario passed.")
    return 0


def validate_agy_docs_scenario() -> int:
    with tempfile.TemporaryDirectory(prefix="keel-agy-docs-") as raw:
        base = Path(raw).resolve()
        env = _agy_cli_env(base, base / "agy-cfg")

        help_res = run_keel(ROOT, "--help", env=env)
        if help_res.returncode != 0:
            report(f"agy-docs: --help exited {help_res.returncode}")
            return 1
        target_lines = [line for line in help_res.stdout.splitlines() if "--target claude|" in line]
        if not target_lines:
            report("agy-docs: --help printed no --target lines")
            return 1
        missing_agy = [line.strip() for line in target_lines if "agy" not in line]
        if missing_agy:
            report(f"agy-docs: --help target lines without agy: {missing_agy}")
            return 1

        bare = run_keel(base, "--init", "--target", env=env)
        if bare.returncode == 0:
            report("agy-docs: --init --target with no value unexpectedly succeeded")
            return 1
        if "agy" not in bare.stderr:
            report(f"agy-docs: missing-target error does not name agy: {bare.stderr!r}")
            return 1

    bootstrap = (ROOT / "assets" / "bootstrap" / "AGENTS.md").read_text(encoding="utf-8")
    if "On Claude and AGY a passing `task-start` guards it by default" not in bootstrap:
        report("agy-docs: assets/bootstrap/AGENTS.md must name Claude and AGY for default task-start guard")
        return 1

    agents_raw = (ROOT / "AGENTS.md").read_bytes()
    if len(agents_raw) > 24000:
        report(
            f"agy-docs: AGENTS.md is {len(agents_raw)} bytes, exceeding AGY's 24000-byte per-file rule cap"
        )
        return 1
    agents_md = agents_raw.decode("utf-8")
    if "on Claude and AGY a passing `task-start` writes the disposable write-guard manifest by default" not in agents_md:
        report("agy-docs: AGENTS.md must name Claude and AGY for default task-start guard")
        return 1
    if "PreInvocation" not in agents_md:
        report("agy-docs: AGENTS.md must name AGY PreInvocation mailbox notices")
        return 1
    if "agy, codex, dsh" not in agents_md:
        report("agy-docs: AGENTS.md must name agy beside codex and dsh for external model CLIs")
        return 1
    if "keel agy" not in agents_md:
        report("agy-docs: AGENTS.md must name managed AGY roles (`keel agy`)")
        return 1

    host_contract = (ROOT / "docs" / "host-contract.md").read_text(encoding="utf-8")
    if "Manual — AGY has no managed idle wake or background shift adapter yet." in host_contract:
        report("agy-docs: docs/host-contract.md still claims AGY has no managed idle wake adapter")
        return 1
    if "keel agy" not in host_contract or "permission-blocked" not in host_contract:
        report("agy-docs: docs/host-contract.md must document managed AGY roles (`keel agy`) and permission-blocked semantics")
        return 1

    for name in ("docs/cli-team.md", "docs/cli-team.zh-CN.md"):
        team_text = (ROOT / name).read_text(encoding="utf-8")
        if "keel agy" not in team_text:
            report(f"agy-docs: {name} does not document managed AGY roles (`keel agy`)")
            return 1

    for name in ("README.md", "README.zh-CN.md"):
        text = (ROOT / name).read_text(encoding="utf-8")
        if "--target agy" not in text:
            report(f"agy-docs: {name} does not document --target agy")
            return 1
        if "keel agy" not in text:
            report(f"agy-docs: {name} does not document `keel agy`")
            return 1
        if "AGY" not in text.splitlines()[4]:
            report(f"agy-docs: {name} tagline does not name AGY")
            return 1
        if "AGY" not in text.splitlines()[8]:
            report(f"agy-docs: {name} targets badge does not name AGY")
            return 1

    updating = (ROOT / "docs" / "updating.md").read_text(encoding="utf-8")
    if "AGY" not in updating:
        report("agy-docs: docs/updating.md does not document AGY")
        return 1
    if "agy plugin" not in updating:
        report("agy-docs: docs/updating.md does not name agy plugin")
        return 1

    for name in ("docs/commands.md", "docs/commands.zh-CN.md"):
        doc_text = (ROOT / name).read_text(encoding="utf-8")
        if "AGY" not in doc_text:
            report(f"agy-docs: {name} does not document AGY")
            return 1

    overlay_marker = f"<!-- keel:openspec-surface-overlay version={PACKAGE_VERSION} -->"
    for skill in ("openspec-propose", "openspec-explore", "openspec-apply-change", "openspec-archive-change", "openspec-sync-specs"):
        skill_path = ROOT / ".agents" / "skills" / skill / "SKILL.md"
        if not skill_path.is_file():
            report(f"agy-docs: missing repo AGY OpenSpec skill {skill_path.relative_to(ROOT)}")
            return 1
        if skill != "openspec-explore" and overlay_marker not in skill_path.read_text(encoding="utf-8"):
            report(f"agy-docs: {skill_path.relative_to(ROOT)} missing current overlay marker {overlay_marker}")
            return 1

    if not (ROOT / ".codex" / "skills" / "openspec-apply-change" / "SKILL.md").is_file():
        report("agy-docs: legacy .codex/skills/openspec-apply-change/SKILL.md must stay intact")
        return 1

    with tempfile.TemporaryDirectory(prefix="keel-agy-rootdoc-") as raw_doc:
        doc_base = Path(raw_doc).resolve()
        doc_env = _agy_cli_env(doc_base, doc_base / "agy-cfg")
        root_doc = run_keel(ROOT, "--doctor", "--target", "agy", env=doc_env)
        if root_doc.returncode != 0:
            report(f"agy-docs: --doctor --target agy on ROOT exited {root_doc.returncode}")
            return 1
        if "OpenSpec action skills: ok - 5/5 under .agents/skills" not in root_doc.stdout:
            report(f"agy-docs: --doctor --target agy on ROOT missing 5/5 under .agents/skills: {root_doc.stdout!r}")
            return 1
        if "Keel apply/archive/sync overlay: ok" not in root_doc.stdout:
            report(f"agy-docs: --doctor --target agy on ROOT overlay not ok: {root_doc.stdout!r}")
            return 1

    print("agy-docs scenario passed.")
    return 0


def validate_agy_mail_hook_scenario() -> int:
    hook_script = ROOT / "plugins" / "keel" / "scripts" / "agy-mail-hook.js"
    if not hook_script.is_file():
        report("agy-mail-hook: missing plugins/keel/scripts/agy-mail-hook.js")
        return 1

    def mail_store_hashes(repo: Path) -> dict[str, str]:
        hashes: dict[str, str] = {}
        for sub in (".git/keel-chat", ".git/keel-mailbox"):
            root_dir = repo / sub
            if not root_dir.exists():
                continue
            for entry in sorted(root_dir.rglob("*")):
                if entry.is_file():
                    rel = entry.relative_to(repo).as_posix()
                    hashes[rel] = hashlib.sha256(entry.read_bytes()).hexdigest()
        return hashes

    def run_hook(
        event_arg: str | None,
        payload: dict,
        env: dict[str, str],
        cwd: Path,
    ) -> subprocess.CompletedProcess[str]:
        cmd = ["node", str(hook_script)]
        if event_arg is not None:
            cmd.append(event_arg)
        return subprocess.run(
            cmd,
            cwd=cwd,
            env=env,
            input=json.dumps(payload),
            text=True,
            capture_output=True,
            timeout=20,
        )

    with tempfile.TemporaryDirectory(prefix="keel-agy-mail-") as raw:
        base = Path(raw).resolve()
        repo = base / "repo"
        repo.mkdir()
        _init_git_repo(repo)
        (repo / "README.md").write_text("demo\n", encoding="utf-8")
        subprocess.run(["git", "add", "README.md"], cwd=repo, check=True)
        subprocess.run(["git", "commit", "-q", "-m", "init"], cwd=repo, check=True)

        tmp_dedup = base / "tmp"
        tmp_dedup.mkdir()
        env = _agy_hook_env(base / "home")
        env["TMPDIR"] = str(tmp_dedup)
        env["KEEL_AGY_MAIL_CACHE_DIR"] = str(tmp_dedup)

        # 1. Unbound worktree stays quiet.
        unbound = run_hook(
            "session-start",
            {"cwd": str(repo), "conversationId": "conv-unbound", "hookEventName": "SessionStart"},
            env,
            ROOT / "plugins" / "keel",
        )
        if unbound.returncode != 0:
            report(f"agy-mail-hook: unbound session-start exited {unbound.returncode}: {unbound.stderr}")
            return 1
        if unbound.stdout.strip():
            report(f"agy-mail-hook: unbound worktree must stay quiet, got: {unbound.stdout!r}")
            return 1

        # Bind receiver role; empty inbox stays quiet.
        bind = run_keel(repo, "mail", "role", "--set", "receiver", env=env)
        if bind.returncode != 0:
            report(f"agy-mail-hook: failed to bind role: {bind.stderr}")
            return 1
        empty = run_hook(
            "pre-invocation",
            {"cwd": str(repo), "conversationId": "conv-empty", "invocationNum": 0, "hookEventName": "PreInvocation"},
            env,
            ROOT / "plugins" / "keel",
        )
        if empty.returncode != 0:
            report(f"agy-mail-hook: empty inbox exited {empty.returncode}: {empty.stderr}")
            return 1
        if empty.stdout.strip():
            report(f"agy-mail-hook: empty inbox must stay quiet, got: {empty.stdout!r}")
            return 1

        # Send first unread message from sender -> receiver.
        sender_env = {**env, "KEEL_MAIL_ROLE": "sender"}
        sent1 = run_keel(
            repo,
            "mail",
            "send",
            "--to",
            "receiver",
            "--subject",
            "First AGY ping",
            "--body",
            "hello from sender",
            env=sender_env,
        )
        if sent1.returncode != 0:
            report(f"agy-mail-hook: failed to send first mail: {sent1.stderr}")
            return 1
        # A same-second presence rewrite can otherwise keep the original bytes.
        presence = repo / ".git/keel-chat/presence/receiver.json"
        presence.parent.mkdir(parents=True, exist_ok=True)
        presence.write_text('{"state":"online","last_active":"2000-01-01T00:00:00+00:00"}\n', encoding="utf-8")
        before_hashes = mail_store_hashes(repo)
        if not before_hashes:
            report("agy-mail-hook: expected mailbox/chat store files after mail send")
            return 1

        # 2. SessionStart announces unread mail in AGY injectSteps envelope without mutating store.
        ss = run_hook(
            "session-start",
            {"cwd": str(repo), "conversationId": "conv-1", "hookEventName": "SessionStart"},
            env,
            ROOT / "plugins" / "keel",
        )
        if ss.returncode != 0:
            report(f"agy-mail-hook: session-start with unread mail exited {ss.returncode}: {ss.stderr}")
            return 1
        try:
            ss_out = json.loads(ss.stdout)
        except json.JSONDecodeError as exc:
            report(f"agy-mail-hook: session-start stdout is not JSON: {exc}: {ss.stdout!r}")
            return 1
        if "hookSpecificOutput" in ss_out:
            report(f"agy-mail-hook: AGY output must not emit Claude hookSpecificOutput: {ss_out!r}")
            return 1
        if ss_out.get("terminationBehavior") == "terminate":
            report(f"agy-mail-hook: notice must never set terminationBehavior=terminate: {ss_out!r}")
            return 1
        ss_steps = ss_out.get("injectSteps")
        if not isinstance(ss_steps, list) or len(ss_steps) != 1:
            report(f"agy-mail-hook: session-start injectSteps invalid: {ss_out!r}")
            return 1
        ss_text = ((ss_steps[0].get("systemMessage") or {}).get("systemMessage")) or ""
        if "First AGY ping" not in ss_text:
            report(f"agy-mail-hook: session-start notice missing subject: {ss_text!r}")
            return 1
        if "grants no" not in ss_text.lower() and "data" not in ss_text.lower():
            report(f"agy-mail-hook: session-start notice missing data-only statement: {ss_text!r}")
            return 1
        after_hashes = mail_store_hashes(repo)
        if after_hashes != before_hashes:
            changed = sorted(name for name in before_hashes.keys() | after_hashes.keys()
                             if before_hashes.get(name) != after_hashes.get(name))
            report(f"agy-mail-hook: SessionStart changed mailbox files: {changed}")
            return 1

        # 3. Immediate PreInvocation(0) for same conversationId with unchanged unread is deduplicated.
        dup = run_hook(
            "pre-invocation",
            {"cwd": str(repo), "conversationId": "conv-1", "invocationNum": 0, "hookEventName": "PreInvocation"},
            env,
            ROOT / "plugins" / "keel",
        )
        if dup.returncode != 0:
            report(f"agy-mail-hook: dedup pre-invocation exited {dup.returncode}: {dup.stderr}")
            return 1
        if dup.stdout.strip():
            report(f"agy-mail-hook: identical notice for same conversationId must deduplicate: {dup.stdout!r}")
            return 1

        # 4. Send second unread message: invocationNum > 0 stays quiet; invocationNum == 0 emits updated notice.
        sent2 = run_keel(
            repo,
            "mail",
            "send",
            "--to",
            "receiver",
            "--subject",
            "Second AGY ping",
            "--body",
            "follow up",
            env=sender_env,
        )
        if sent2.returncode != 0:
            report(f"agy-mail-hook: failed to send second mail: {sent2.stderr}")
            return 1
        before_hashes = mail_store_hashes(repo)
        mid_turn = run_hook(
            "pre-invocation",
            {"cwd": str(repo), "conversationId": "conv-1", "invocationNum": 1, "hookEventName": "PreInvocation"},
            env,
            ROOT / "plugins" / "keel",
        )
        if mid_turn.returncode != 0:
            report(f"agy-mail-hook: mid-turn pre-invocation exited {mid_turn.returncode}: {mid_turn.stderr}")
            return 1
        if mid_turn.stdout.strip():
            report(f"agy-mail-hook: mid-turn invocationNum>0 must stay quiet: {mid_turn.stdout!r}")
            return 1

        next_turn = run_hook(
            "pre-invocation",
            {"cwd": str(repo), "conversationId": "conv-1", "invocationNum": 0, "hookEventName": "PreInvocation"},
            env,
            ROOT / "plugins" / "keel",
        )
        if next_turn.returncode != 0:
            report(f"agy-mail-hook: next-turn pre-invocation exited {next_turn.returncode}: {next_turn.stderr}")
            return 1
        try:
            nt_out = json.loads(next_turn.stdout)
        except json.JSONDecodeError as exc:
            report(f"agy-mail-hook: next-turn stdout not JSON: {exc}: {next_turn.stdout!r}")
            return 1
        nt_text = (((nt_out.get("injectSteps") or [{}])[0].get("systemMessage") or {}).get("systemMessage")) or ""
        if "Second AGY ping" not in nt_text:
            report(f"agy-mail-hook: next-turn notice missing new subject: {nt_text!r}")
            return 1
        after_hashes = mail_store_hashes(repo)
        if after_hashes != before_hashes:
            changed = sorted(name for name in before_hashes.keys() | after_hashes.keys()
                             if before_hashes.get(name) != after_hashes.get(name))
            report(f"agy-mail-hook: PreInvocation changed mailbox files: {changed}")
            return 1

        # 5. workspacePaths[0] fallback when cwd is absent or empty.
        wp_fallback = run_hook(
            "pre-invocation",
            {"cwd": "", "workspacePaths": [str(repo)], "conversationId": "conv-wp", "invocationNum": 0, "hookEventName": "PreInvocation"},
            env,
            ROOT / "plugins" / "keel",
        )
        if wp_fallback.returncode != 0:
            report(f"agy-mail-hook: workspacePaths fallback exited {wp_fallback.returncode}: {wp_fallback.stderr}")
            return 1
        try:
            wp_out = json.loads(wp_fallback.stdout)
        except json.JSONDecodeError as exc:
            report(f"agy-mail-hook: workspacePaths fallback stdout not JSON: {exc}: {wp_fallback.stdout!r}")
            return 1
        wp_text = (((wp_out.get("injectSteps") or [{}])[0].get("systemMessage") or {}).get("systemMessage")) or ""
        if "Second AGY ping" not in wp_text:
            report(f"agy-mail-hook: workspacePaths fallback did not resolve repo: {wp_text!r}")
            return 1

        # 6. Provider failure (missing CLI / timeout) emits non-blocking fallback at most once per conversationId.
        bad_env = {**env, "KEEL_CLI": str(base / "nonexistent-keel-bin")}
        fail1 = run_hook(
            "pre-invocation",
            {"cwd": str(repo), "conversationId": "conv-fail", "invocationNum": 0, "hookEventName": "PreInvocation"},
            bad_env,
            ROOT / "plugins" / "keel",
        )
        if fail1.returncode != 0:
            report(f"agy-mail-hook: missing CLI must exit 0, got {fail1.returncode}")
            return 1
        try:
            fail1_out = json.loads(fail1.stdout)
        except json.JSONDecodeError as exc:
            report(f"agy-mail-hook: missing CLI fallback not JSON: {exc}: {fail1.stdout!r}")
            return 1
        fail1_text = (((fail1_out.get("injectSteps") or [{}])[0].get("systemMessage") or {}).get("systemMessage")) or ""
        if "keel mail list" not in fail1_text:
            report(f"agy-mail-hook: fallback missing manual keel mail list hint: {fail1_text!r}")
            return 1
        if fail1_out.get("terminationBehavior") == "terminate":
            report(f"agy-mail-hook: fallback must not terminate: {fail1_out!r}")
            return 1

        fail2 = run_hook(
            "pre-invocation",
            {"cwd": str(repo), "conversationId": "conv-fail", "invocationNum": 0, "hookEventName": "PreInvocation"},
            bad_env,
            ROOT / "plugins" / "keel",
        )
        if fail2.returncode != 0:
            report(f"agy-mail-hook: repeated failure must exit 0, got {fail2.returncode}")
            return 1
        if fail2.stdout.strip():
            report(f"agy-mail-hook: repeated failure for same conversationId must dedup: {fail2.stdout!r}")
            return 1

        # Short-timeout hang stub.
        hang_stub = base / "hang-keel.sh"
        hang_stub.write_text("#!/bin/sh\nsleep 5\n", encoding="utf-8")
        hang_stub.chmod(0o755)
        hang_env = {**env, "KEEL_CLI": str(hang_stub), "KEEL_HOOK_TIMEOUT_MS": "200"}
        hung = run_hook(
            "pre-invocation",
            {"cwd": str(repo), "conversationId": "conv-timeout", "invocationNum": 0, "hookEventName": "PreInvocation"},
            hang_env,
            ROOT / "plugins" / "keel",
        )
        if hung.returncode != 0:
            report(f"agy-mail-hook: timed-out provider must exit 0, got {hung.returncode}")
            return 1
        try:
            hung_out = json.loads(hung.stdout)
        except json.JSONDecodeError as exc:
            report(f"agy-mail-hook: timeout fallback not JSON: {exc}: {hung.stdout!r}")
            return 1
        hung_text = (((hung_out.get("injectSteps") or [{}])[0].get("systemMessage") or {}).get("systemMessage")) or ""
        if "keel mail list" not in hung_text:
            report(f"agy-mail-hook: timeout fallback missing manual keel mail list hint: {hung_text!r}")
            return 1

        # Verify unread count stayed intact after all hooks.
        listed = run_keel(repo, "mail", "list", "--json", env=env)
        if listed.returncode != 0:
            report(f"agy-mail-hook: keel mail list failed: {listed.stderr}")
            return 1
        unread_payload = json.loads(listed.stdout)
        unread_items = unread_payload.get("messages") or unread_payload.get("unread") or []
        if len(unread_items) != 2:
            report(f"agy-mail-hook: expected 2 unconsumed unread messages, got {len(unread_items)}: {unread_payload!r}")
            return 1

    print("agy-mail-hook scenario passed.")
    return 0


def _write_fake_agy_acp_script(path: Path) -> None:
    """Write a stand-in `agy` executable implementing AGY 1.5.20 ACP semantics."""
    script = r'''#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const args = process.argv.slice(2);
const statePath = process.env.FAKE_AGY_STATE;
if (!statePath) {
  process.stderr.write('FAKE_AGY_STATE is required\n');
  process.exit(2);
}

function readState() {
  if (!fs.existsSync(statePath)) {
    return { sessions: {}, calls: [], argvLog: [], nextBehavior: {} };
  }
  return JSON.parse(fs.readFileSync(statePath, 'utf8'));
}

function writeState(state) {
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2));
}

if (args[0] !== 'acp') {
  process.stderr.write('unexpected subcommand: ' + args[0] + '\n');
  process.exit(2);
}

const initState = readState();
initState.argvLog.push(args);
writeState(initState);

let buf = '';
let reqSeq = 1000;
const serverPending = new Map();

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

function recordCall(method, params) {
  const st = readState();
  st.calls.push({ method, params });
  writeState(st);
}

function handleMessage(msg) {
  if (msg.id !== undefined && !msg.method && serverPending.has(msg.id)) {
    const entry = serverPending.get(msg.id);
    serverPending.delete(msg.id);
    entry(msg);
    return;
  }
  const { id, method, params = {} } = msg;
  recordCall(method, params);
  const st = readState();

  if (method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: 1,
        agentCapabilities: {
          loadSession: true,
          sessionCapabilities: { resume: {}, close: {}, load: {}, list: {}, additionalDirectories: {} },
        },
        agentInfo: { name: 'Antigravity ACP Server', version: '1.5.20-standin' },
      },
    });
    return;
  }

  if (method === 'session/new') {
    if (st.nextBehavior && st.nextBehavior.failNew) {
      delete st.nextBehavior.failNew;
      writeState(st);
      send({ jsonrpc: '2.0', id, error: { code: -32603, message: 'simulated session/new failure' } });
      return;
    }
    const sid = crypto.randomUUID();
    st.sessions[sid] = {
      sessionId: sid,
      cwd: params.cwd,
      title: '(untitled)',
      updatedAt: new Date().toISOString(),
      listed: false,
      mode: 'default',
      model: 'gemini-4-neon',
      prompts: [],
    };
    writeState(st);
    send({
      jsonrpc: '2.0',
      id,
      result: {
        sessionId: sid,
        modes: { currentModeId: 'default' },
        models: { currentModelId: 'gemini-4-neon-high' },
      },
    });
    return;
  }

  if (method === 'session/list') {
    // Deliberately ignore params.cwd filter, matching measured agy 1.5.20 F1.
    const sessions = Object.values(st.sessions)
      .filter((s) => s.listed)
      .map((s) => ({
        sessionId: s.sessionId,
        cwd: s.cwdOverride || s.cwd,
        title: s.title,
        updatedAt: s.updatedAt,
      }));
    send({ jsonrpc: '2.0', id, result: { sessions } });
    return;
  }

  if (method === 'session/resume') {
    const sess = st.sessions[params.sessionId];
    if (!sess) {
      send({ jsonrpc: '2.0', id, error: { code: -32603, message: `Failed to read session ${params.sessionId}; retry, or load it with session/load` } });
      return;
    }
    // Deliberately do NOT validate params.cwd, matching measured agy 1.5.20 F4.
    send({
      jsonrpc: '2.0',
      id,
      result: {
        sessionId: sess.sessionId,
        modes: { currentModeId: sess.mode },
        models: { currentModelId: sess.model },
      },
    });
    return;
  }

  if (method === 'session/set_config_option') {
    const sess = st.sessions[params.sessionId];
    if (!sess) {
      send({ jsonrpc: '2.0', id, error: { code: -32002, message: `Session not found: ${params.sessionId}` } });
      return;
    }
    if (params.configId === 'mode') sess.mode = params.value;
    if (params.configId === 'model') sess.model = params.value;
    writeState(st);
    send({
      jsonrpc: '2.0',
      id,
      result: {
        configOptions: [
          { id: 'mode', currentValue: sess.mode },
          { id: 'model', currentValue: sess.model },
        ],
      },
    });
    return;
  }

  if (method === 'session/prompt') {
    const sess = st.sessions[params.sessionId];
    if (!sess) {
      send({ jsonrpc: '2.0', id, error: { code: -32002, message: `Session not found: ${params.sessionId}` } });
      return;
    }
    const text = (params.prompt || []).map((p) => p.text || '').join('\n');
    sess.prompts.push(text);
    sess.listed = true;
    sess.updatedAt = new Date().toISOString();
    writeState(st);

    if (st.nextBehavior && st.nextBehavior.failPrompt) {
      delete st.nextBehavior.failPrompt;
      writeState(st);
      send({ jsonrpc: '2.0', id, error: { code: -32603, message: 'simulated prompt crash' } });
      return;
    }

    if (st.nextBehavior && st.nextBehavior.requestPermission) {
      const reqInfo = st.nextBehavior.requestPermission;
      delete st.nextBehavior.requestPermission;
      writeState(st);
      const permId = ++reqSeq;
      serverPending.set(permId, (reply) => {
        const st2 = readState();
        st2.calls.push({ method: 'permission_response', result: reply.result || reply.error });
        writeState(st2);
        send({
          jsonrpc: '2.0',
          method: 'session/update',
          params: {
            sessionId: sess.sessionId,
            update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: 'Permission denied by client.' } },
          },
        });
        send({ jsonrpc: '2.0', id, result: { stopReason: 'end_turn' } });
      });
      send({
        jsonrpc: '2.0',
        id: permId,
        method: 'session/request_permission',
        params: {
          sessionId: sess.sessionId,
          toolCall: { title: reqInfo.title || 'run_command: rm -rf /tmp/x', kind: 'execute' },
          options: [
            { optionId: 'allow_once', name: 'Allow once', kind: 'allow_once' },
            { optionId: 'reject_once', name: 'Reject', kind: 'reject_once' },
          ],
        },
      });
      return;
    }

    const replyText = st.nextBehavior?.replyText ?? 'STANDIN_OK';
    const stopReason = st.nextBehavior?.stopReason ?? 'end_turn';
    if (st.nextBehavior) {
      delete st.nextBehavior.replyText;
      delete st.nextBehavior.stopReason;
      writeState(st);
    }
    send({
      jsonrpc: '2.0',
      method: 'session/update',
      params: {
        sessionId: sess.sessionId,
        update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: replyText } },
      },
    });
    send({ jsonrpc: '2.0', id, result: { stopReason, usage: { totalTokens: 42 } } });
    return;
  }

  if (method === 'session/close') {
    send({ jsonrpc: '2.0', id, result: {} });
    return;
  }

  send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
}

process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buf += chunk;
  let idx;
  while ((idx = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    handleMessage(JSON.parse(line));
  }
});
'''
    path.write_text(script, encoding="utf-8")
    path.chmod(0o755)


def _validate_shared_role_ownership(base, repo, worker, worker_json, state_file, env) -> int:
    def refuses(result, cause, label):
        if result.returncode == 0:
            report(f"agy-managed-host: {label}: unexpectedly succeeded: {result.stdout}")
            return False
        if cause not in result.stderr:
            report(f"agy-managed-host: {label}: {result.stderr or result.stdout}")
            return False
        return True

    conflict = "managed role ownership conflict"
    missing_socket = str(base / "missing.sock")
    before = state_file.read_bytes()
    start = run_keel(worker, "codex", "start", "--role", "worker", "--socket", missing_socket, env=env)
    if not refuses(start, conflict, "Codex start must report competing AGY registration"):
        return 1
    inspection = run_keel(worker, "codex", "inspect-registration", "--repo", str(worker), "--role",
                          "worker", "--socket", missing_socket, "--thread", "fixture-thread",
                          "--authority", "fixture", env=env)
    if not refuses(inspection, conflict, "Codex onboarding must report competing AGY registration"):
        return 1

    independent = base / "independent"
    subprocess.run(["git", "-C", str(repo), "worktree", "add", "-b", "independent", str(independent)],
                   check=True, capture_output=True)
    bind = run_keel(independent, "chat", "role", "--set", "independent", env=env)
    if bind.returncode != 0:
        report(f"agy-managed-host: bind independent role failed: {bind.stderr}")
        return 1
    holding_path = str(base / "holding.sock")
    with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as listener:
        listener.bind(holding_path)
        listener.listen()
        listener.settimeout(10)
        start_args = ["node", str(ROOT / "bin" / "keel.js"), "codex", "start", "--role",
                      "independent", "--socket", holding_path, "--timeout", "10000"]
        with subprocess.Popen(start_args, cwd=independent, env=env,
                              stdout=subprocess.PIPE, stderr=subprocess.PIPE) as pending:
            with listener.accept()[0]:
                agy = run_keel(independent, "agy", "start", "--role", "independent", env=env)
                held = refuses(agy, "managed role registration in progress",
                               "AGY start must wait while Codex is registering the role")
            pending.communicate(timeout=15)
        if not held:
            return 1

    codex_dir = worker_json.parent.parent / "codex-roles"
    codex_dir.mkdir(exist_ok=True)
    independent_registry = codex_dir / "independent.json"
    independent_registry.write_text(json.dumps({
        "state": "creation-pending", "role": "independent",
        "worktree": str(independent), "socket": missing_socket,
    }), encoding="utf-8")
    agy = run_keel(independent, "agy", "start", "--role", "independent", env=env)
    if not refuses(agy, conflict, "AGY start must report a pending Codex registration"):
        return 1
    if state_file.read_bytes() != before:
        report("agy-managed-host: registration refusal contacted the AGY host")
        return 1
    independent_registry.unlink()
    agy = run_keel(independent, "agy", "start", "--role", "independent", env=env)
    if agy.returncode != 0:
        report(f"agy-managed-host: independent AGY start failed: {agy.stderr}")
        return 1
    added = run_keel(repo, "chat", "group", "add", "team", "independent", env=env)
    if added.returncode != 0:
        report(f"agy-managed-host: add independent role failed: {added.stderr}")
        return 1

    records = {}
    for role in ("worker", "independent"):
        todo = run_keel(repo, "chat", "todo", "team", "--assignee", role, "Check managed ownership", "--json", env=env)
        if todo.returncode != 0:
            report(f"agy-managed-host: ownership todo for {role} failed: {todo.stderr}")
            return 1
        records[role] = json.loads(todo.stdout)["id"]
    codex_registry = codex_dir / "worker.json"
    codex_registry.write_text(json.dumps({
        "state": "managed", "role": "worker", "worktree": str(worker),
        "socket": missing_socket, "thread": "legacy-codex",
    }), encoding="utf-8")
    registrations = {file: file.read_bytes() for file in (worker_json, codex_registry)}
    before = json.loads(state_file.read_text(encoding="utf-8"))["calls"]
    for host in ("codex", "agy"):
        attempted = run_keel(worker, host, "deliver", "--role", "worker", "--record", records["worker"],
                             "--text", "Must stay unsubmitted", "--json", env=env)
        if not refuses(attempted, conflict, f"{host} delivery must refuse the dual registration"):
            return 1
        drain = run_keel(worker, host, "drain", "--role", "worker", "--json", env=env)
        if drain.returncode == 0:
            report(f"agy-managed-host: {host} drain unexpectedly succeeded for the conflicted role")
            return 1
        if not any(conflict in row.get("error", "") for row in json.loads(drain.stdout)["deliveries"]):
            report(f"agy-managed-host: {host} drain omitted the conflict: {drain.stdout}")
            return 1

    with ThreadPoolExecutor(max_workers=2) as pool:
        ticks = list(pool.map(lambda _: run_keel(repo, "tick", "--json", env=env), range(2)))
    for tick in ticks:
        if tick.returncode != 0:
            report(f"agy-managed-host: concurrent tick failed: {tick.stderr}")
            return 1
        result = json.loads(tick.stdout)
        for host in ("codex", "agy"):
            if not any(row["role"] == "worker" and conflict in row.get("error", "") for row in result[host]):
                report(f"agy-managed-host: tick did not report the {host} conflict: {result[host]!r}")
                return 1
    if any(file.read_bytes() != contents for file, contents in registrations.items()):
        report("agy-managed-host: tick changed one of the conflicting registrations")
        return 1
    after = json.loads(state_file.read_text(encoding="utf-8"))["calls"]
    prompts = [json.dumps(call["params"]) for call in after[len(before):] if call["method"] == "session/prompt"]
    if len(prompts) != 1:
        report(f"agy-managed-host: concurrent ticks should start one native prompt, got {prompts!r}")
        return 1
    if records["independent"] not in prompts[0]:
        report(f"agy-managed-host: the single prompt did not belong to the independent role: {prompts[0]}")
        return 1
    receipt = run_keel(repo, "chat", "show", records["independent"], "--json", env=env)
    if receipt.returncode != 0:
        report(f"agy-managed-host: cannot read independent receipt: {receipt.stderr}")
        return 1
    if json.loads(receipt.stdout)["delivery"]["state"] != "acknowledged":
        report(f"agy-managed-host: independent receipt was not acknowledged: {receipt.stdout}")
        return 1

    renamed = run_keel(independent, "chat", "role", "--rename", "independent", "renamed-worker", env=env)
    if renamed.returncode != 0:
        report(f"agy-managed-host: rename independent role failed: {renamed.stderr}")
        return 1
    start = run_keel(independent, "codex", "start", "--role", "renamed-worker", "--socket", missing_socket, env=env)
    if not refuses(start, conflict, "renamed role must retain the competing registration"):
        return 1
    former_lock = worker_json.parent.parent / "managed-role-registrations" / "independent.lock"
    former_lock.touch(exist_ok=False)
    try:
        agy = run_keel(independent, "agy", "start", "--role", "renamed-worker", env=env)
        if not refuses(agy, "managed role registration in progress", "renamed role must respect its former registration lock"):
            return 1
    finally:
        former_lock.unlink()
    return 0


def _validate_portable_managed_receipts(repo, worker_json, agy_todo, env) -> int:
    codex_registry = worker_json.parent.parent / "codex-roles" / worker_json.name
    codex = json.loads(codex_registry.read_text(encoding="utf-8"))

    def write_claims(todo_id):
        codex["deliveries"] = {hashlib.sha256(todo_id.encode()).hexdigest(): {
            "record": todo_id, "state": "delivered", "thread": codex["thread"], "turn": "recorded-turn",
            "resultSource": {"socket": codex["socket"], "migrations": 0},
            "result": {"text": "CODEX_RESULT", "role": "worker", "thread": codex["thread"], "turn": "recorded-turn"},
        }}
        codex_registry.write_text(json.dumps(codex), encoding="utf-8")

    # The same todo has two historical receipts. Neither host can be contacted.
    write_claims(agy_todo)
    before = {file: file.read_bytes() for file in (worker_json, codex_registry)}
    status = run_keel(repo, "chat", "show", agy_todo, "--json", env=env)
    if status.returncode != 0:
        report(f"agy-managed-host: portable receipt query failed: {status.stderr}")
        return 1
    view = json.loads(status.stdout)
    if view["delivery"] != {"state": "unknown", "reason": "ownership-conflict"}:
        report(f"agy-managed-host: portable status must report receipt conflict, got {view['delivery']!r}")
        return 1
    if "result" in view:
        report("agy-managed-host: portable status selected a result from conflicting receipts")
        return 1
    collect = run_keel(repo, "chat", "show", agy_todo, "--collect", "--json", env=env)
    if collect.returncode == 0:
        report("agy-managed-host: portable collection unexpectedly accepted conflicting receipts")
        return 1
    if "managed receipt ownership conflict" not in collect.stderr:
        report(f"agy-managed-host: portable collection omitted the conflict: {collect.stderr}")
        return 1
    if any(file.read_bytes() != content for file, content in before.items()):
        report("agy-managed-host: receipt conflict changed a host registry")
        return 1

    # One original receipt remains a valid historical record even when both
    # adapters still have a role registration.
    todo = run_keel(repo, "chat", "todo", "team", "--assignee", "worker",
                    "Check single Codex receipt", "--json", env=env)
    if todo.returncode != 0:
        report(f"agy-managed-host: cannot create single-receipt todo: {todo.stderr}")
        return 1
    codex_todo = json.loads(todo.stdout)["id"]
    write_claims(codex_todo)
    for todo_id, expected in ((agy_todo, "AGY_RESULT_42"), (codex_todo, "CODEX_RESULT")):
        for flags in (("--json",), ("--collect", "--json")):
            status = run_keel(repo, "chat", "show", todo_id, *flags, env=env)
            if status.returncode != 0:
                report(f"agy-managed-host: single receipt {flags} failed: {status.stderr}")
                return 1
            view = json.loads(status.stdout)
            if view["delivery"] != {"state": "acknowledged"}:
                report(f"agy-managed-host: single receipt {flags} lost acknowledgement: {view['delivery']!r}")
                return 1
            if view.get("result", {}).get("text") != expected:
                report(f"agy-managed-host: single receipt {flags} missed the original result: {view!r}")
                return 1
            if view["task"]["state"] != "open":
                report(f"agy-managed-host: single receipt {flags} changed task closure: {view['task']!r}")
                return 1

    original = worker_json.read_bytes()
    damaged = b"null\n"
    worker_json.write_bytes(damaged)
    try:
        for flags in (("--json",), ("--collect", "--json")):
            status = run_keel(repo, "chat", "show", codex_todo, *flags, env=env)
            if status.returncode != 0:
                report(f"agy-managed-host: Codex receipt must survive null AGY registration: {status.stderr}")
                return 1
            if json.loads(status.stdout).get("result", {}).get("text") != "CODEX_RESULT":
                report(f"agy-managed-host: query lost the readable Codex receipt: {status.stdout}")
                return 1
        if worker_json.read_bytes() != damaged:
            report("agy-managed-host: portable query changed the damaged AGY registration")
            return 1
    finally:
        worker_json.write_bytes(original)
    return 0


def validate_agy_workflow_result_scenario() -> int:
    label = "agy-workflow-result:"
    with tempfile.TemporaryDirectory(prefix="keel-agy-workflow-") as raw:
        base = Path(raw).resolve()
        repo = base / "repo"
        repo.mkdir()
        _init_git_repo(repo)
        subprocess.run(["git", "commit", "--allow-empty", "-qm", "workflow fixture"],
                       cwd=repo, check=True, capture_output=True)
        fake_agy = base / "fake-agy"
        _write_fake_agy_acp_script(fake_agy)
        state_file = base / "fake-agy-state.json"
        env = _agy_cli_env(base, base / "agy-cfg")
        env.update(KEEL_AGY_BIN=str(fake_agy), FAKE_AGY_STATE=str(state_file),
                   KEEL_AGY_LOG_FILE=str(base / "acp.log"))
        offline = {**env, "KEEL_AGY_BIN": str(base / "offline")}
        bound = run_keel(repo, "chat", "role", "--set", "worker", env=env)
        if bound.returncode:
            report(f"{label} role binding failed: {bound.stderr}")
            return 1
        started = run_keel(repo, "agy", "start", "--role", "worker", "--json", env=env)
        if started.returncode:
            report(f"{label} native start failed: {started.stderr}")
            return 1
        original_session = json.loads(started.stdout)["sessionId"]

        def deliver(record: str, *, env_for_call: dict[str, str] = env) -> subprocess.CompletedProcess:
            return run_keel(repo, "agy", "deliver", "--role", "worker", "--record", record,
                            "--expect-result", "--text", "fixture input", "--json", env=env_for_call)

        def portable(record: str, *, env_for_call: dict[str, str] = env) -> dict:
            called = run_keel(repo, "workflow", "deliver", "--role", "worker", "--record", record,
                              "--text", "fixture input", "--json", env=env_for_call)
            if called.returncode:
                raise RuntimeError(f"{label} portable workflow delivery failed: {called.stderr}")
            return json.loads(called.stdout)

        def observe(record: str) -> dict:
            found = run_keel(repo, "agy", "result", "--role", "worker", "--record", record, "--json", env=offline)
            if found.returncode:
                raise RuntimeError(f"{label} offline lookup failed: {found.stderr}")
            return json.loads(found.stdout)

        def next_reply(text: str, stop_reason: str = "end_turn") -> None:
            state = json.loads(state_file.read_bytes())
            state["nextBehavior"] = {"replyText": text, "stopReason": stop_reason}
            state_file.write_text(json.dumps(state), encoding="utf-8")

        def observe_portable(record: str) -> dict:
            found = run_keel(repo, "workflow", "result", "--role", "worker", "--record", record, "--json", env=offline)
            if found.returncode:
                raise RuntimeError(f"{label} portable lookup failed: {found.stderr}")
            return json.loads(found.stdout)

        record = "external-attempt-44"
        next_reply(json.dumps({"attemptId": record, "result": "measured fixture result"}))
        first = portable(record)
        expected = {"role": "worker", "record": record, "submission": {"state": "acknowledged"}}
        if first != expected:
            report(f"{label} portable workflow delivery did not acknowledge: {first}")
            return 1
        state = json.loads(state_file.read_bytes())
        prompts = [call for call in state["calls"] if call["method"] == "session/prompt"]
        if len(prompts) != 1:
            report(f"{label} expected exactly one native prompt: {prompts!r}")
            return 1
        if record not in json.dumps(prompts[0]):
            report(f"{label} native prompt omitted the original attempt ID.")
            return 1
        before = state_file.read_bytes()

        receipt = observe(record)
        if receipt.get("sessionId") != original_session:
            report(f"{label} the result changed the original native session: {receipt}")
            return 1
        if receipt.get("record") != record:
            report(f"{label} the result changed the original attempt: {receipt}")
            return 1
        if receipt.get("resultObservation") != {"state": "available", "text": "measured fixture result"}:
            report(f"{label} could not read the stored result: {receipt}")
            return 1

        duplicate = deliver(record, env_for_call=offline)
        if duplicate.returncode:
            report(f"{label} repeated known attempt failed offline: {duplicate.stderr}")
            return 1
        if json.loads(duplicate.stdout)["state"] != "already-delivered":
            report(f"{label} repeated attempt was not deduplicated: {duplicate.stdout}")
            return 1
        if portable(record, env_for_call=offline) != expected:
            report(f"{label} portable offline duplicate did not use the recorded acknowledgement.")
            return 1
        if state_file.read_bytes() != before:
            report(f"{label} an offline query or duplicate reached ACP.")
            return 1

        next_reply(json.dumps({"attemptId": "wrong-attempt", "result": "must not be reported"}))
        mismatch = deliver("external-attempt-45")
        if mismatch.returncode:
            report(f"{label} mismatch fixture did not complete delivery: {mismatch.stderr}")
            return 1
        if observe("external-attempt-45")["resultObservation"].get("state") != "unavailable":
            report(f"{label} returned a result with the wrong attempt ID.")
            return 1

        registry_file = repo / ".git/keel-chat/agy-roles/worker.json"
        for stop_reason in ("max_tokens", "max_turn_requests"):
            limited_record = f"turn-limit-{stop_reason}"
            next_reply(json.dumps({"attemptId": limited_record, "result": "partial text"}), stop_reason)
            count_before = sum(call["method"] == "session/prompt" for call in json.loads(state_file.read_bytes())["calls"])
            submitted = portable(limited_record)
            acknowledged = {"role": "worker", "record": limited_record, "submission": {"state": "acknowledged"}}
            if submitted != acknowledged:
                report(f"{label} portable turn limit did not acknowledge: {stop_reason}: {submitted}")
                return 1
            before = (state_file.read_bytes(), registry_file.read_bytes())
            calls = [call for call in json.loads(before[0])["calls"] if call["method"] == "session/prompt"]
            observed = observe_portable(limited_record)
            if len(calls) != count_before + 1:
                report(f"{label} a limited submission did not send one native prompt: {stop_reason}")
                return 1
            if calls[-1]["params"]["sessionId"] != original_session:
                report(f"{label} a limited submission sent its prompt to another session: {stop_reason}")
                return 1
            if observe(limited_record)["sessionId"] != original_session:
                report(f"{label} the limit receipt lost the original native session: {stop_reason}")
                return 1
            if observed != {
                "role": "worker", "record": limited_record, "delivery": {"state": "acknowledged"},
                "execution": {"state": "blocked", "reason": "resource-exhausted"},
                "result": {"state": "unavailable", "reason": "turn-failed"},
            }:
                report(f"{label} portable query lost the native limit or exposed partial text: {observed}")
                return 1
            for delivery_env in (offline, env):
                if portable(limited_record, env_for_call=delivery_env) != acknowledged:
                    report(f"{label} the same limit record no longer acknowledged its original prompt.")
                    return 1
            if (state_file.read_bytes(), registry_file.read_bytes()) != before:
                report(f"{label} a limit lookup or repeat changed the original claim or ACP trace.")
                return 1

        for stop_reason in ("refusal", "unrecognized"):
            unknown_record = f"other-stop-{stop_reason}"
            next_reply("Do not treat this as a limit", stop_reason)
            unknown = {"state": "unknown", "reason": "submission-unverified"}
            if portable(unknown_record)["submission"] != unknown:
                report(f"{label} an unsupported outcome was promoted to an acknowledgement.")
                return 1
            before = (state_file.read_bytes(), registry_file.read_bytes())
            if observe_portable(unknown_record)["execution"] != {"state": "unknown"}:
                report(f"{label} an unsupported outcome was promoted to a known execution state.")
                return 1
            if portable(unknown_record)["submission"] != unknown:
                report(f"{label} repeating an unsupported outcome changed its acknowledgement.")
                return 1
            if (state_file.read_bytes(), registry_file.read_bytes()) != before:
                report(f"{label} an unsupported outcome changed its claim or caused a new ACP call.")
                return 1

        next_reply("ordinary partial output", "max_tokens")
        plain_limit = run_keel(repo, "agy", "deliver", "--role", "worker", "--record", "plain-limit",
                               "--text", "ordinary fixture", "--json", env=env)
        if plain_limit.returncode == 0:
            report(f"{label} a plain delivery gained workflow resource acknowledgement: {plain_limit.stdout}")
            return 1
        if "pending claim retained" not in plain_limit.stderr:
            report(f"{label} a plain delivery failed without preserving its earlier diagnostic: {plain_limit.stderr}")
            return 1

        state = json.loads(state_file.read_bytes())
        state["nextBehavior"] = {"requestPermission": {"title": "fixture approval"}}
        state_file.write_text(json.dumps(state), encoding="utf-8")
        denied = portable("portable-blocked")
        if denied.get("submission") != {"state": "blocked", "reason": "permission-blocked"}:
            report(f"{label} portable permission blockage was not preserved: {denied}")
            return 1
        observed = run_keel(repo, "workflow", "result", "--role", "worker", "--record",
                            "portable-blocked", "--json", env=offline)
        if observed.returncode:
            report(f"{label} portable query failed: {observed.stderr}")
            return 1
        if json.loads(observed.stdout)["execution"] != {
            "state": "blocked", "reason": "permission-blocked",
        }:
            report(f"{label} portable query lost the original permission evidence: {observed.stdout}")
            return 1

        plain = run_keel(repo, "agy", "deliver", "--role", "worker", "--record", "plain-attempt",
                         "--text", "ordinary fixture", "--json", env=env)
        if plain.returncode:
            report(f"{label} plain fixture could not submit: {plain.stderr}")
            return 1
        before = (state_file.read_bytes(), registry_file.read_bytes())
        direct = deliver("plain-attempt", env_for_call=offline)
        if direct.returncode == 0:
            report(f"{label} result opt-in unexpectedly accepted an ordinary claim: {direct.stdout}")
            return 1
        if "without a workflow result" not in direct.stderr:
            report(f"{label} result opt-in refusal did not name the ordinary claim: {direct.stderr}")
            return 1
        after = portable("plain-attempt", env_for_call=offline)
        if after.get("submission") != {"state": "unknown", "reason": "submission-unverified"}:
            report(f"{label} plain delivery was misreported as a portable acknowledgement: {after}")
            return 1
        if (state_file.read_bytes(), registry_file.read_bytes()) != before:
            report(f"{label} plain delivery was changed or reached ACP during result opt-in.")
            return 1

        claims = json.loads(registry_file.read_bytes())
        claims["deliveries"]["damaged-attempt"] = None
        registry_file.write_text(json.dumps(claims), encoding="utf-8")
        before = (state_file.read_bytes(), registry_file.read_bytes())
        rejected = deliver("damaged-attempt", env_for_call=offline)
        if not rejected.returncode:
            report(f"{label} damaged claim permitted another delivery.")
            return 1
        if "delivery claim" not in rejected.stderr:
            report(f"{label} refusal did not name the original invalid claim: {rejected.stderr}")
            return 1
        if observe("damaged-attempt")["resultObservation"].get("state") != "unknown":
            report(f"{label} an unreadable claim was not reported unknown.")
            return 1
        if (state_file.read_bytes(), registry_file.read_bytes()) != before:
            report(f"{label} an uncertain claim was rewritten or reached ACP.")
            return 1

        # Each fixture keeps the exact pre-refusal bytes. Only the result
        # source changes, so the original native session cannot be inferred.
        intact = registry_file.read_text(encoding="utf-8")
        for cause in ("missing original session", "limit with a result", "null delivery map"):
            damaged = json.loads(intact)
            if cause == "missing original session":
                del damaged["deliveries"][record]["sessionId"]
            elif cause == "limit with a result":
                damaged["deliveries"][record]["stopReason"] = "max_tokens"
            else:
                damaged["deliveries"] = None
            registry_file.write_text(json.dumps(damaged), encoding="utf-8")
            before = (state_file.read_bytes(), registry_file.read_bytes())
            if observe(record)["resultObservation"].get("state") != "unknown":
                report(f"{label} damaged result source was accepted: {cause}.")
                return 1
            retry = deliver(record, env_for_call=offline)
            if retry.returncode == 0:
                report(f"{label} damaged result source allowed another prompt: {cause}.")
                return 1
            if "delivery claim" not in retry.stderr:
                report(f"{label} damaged result source was not handled as an existing claim: {retry.stderr}")
                return 1
            if (state_file.read_bytes(), registry_file.read_bytes()) != before:
                report(f"{label} damaged result source changed durable state: {cause}.")
                return 1

    report("agy-workflow-result scenario passed.")
    return 0


def validate_agy_managed_host_scenario() -> int:
    with tempfile.TemporaryDirectory(prefix="keel-agy-managed-") as raw:
        base = Path(raw).resolve()
        repo = base / "repo"
        repo.mkdir()
        _init_git_repo(repo)
        subprocess.run(["git", "-C", str(repo), "commit", "--allow-empty", "-m", "init"], check=True, capture_output=True)
        fake_agy = base / "fake-agy"
        _write_fake_agy_acp_script(fake_agy)
        state_file = base / "fake-agy-state.json"

        env = _agy_cli_env(base, base / "agy-cfg")
        env["KEEL_AGY_BIN"] = str(fake_agy)
        env["FAKE_AGY_STATE"] = str(state_file)
        env["KEEL_AGY_LOG_FILE"] = str(base / "acp.log")

        # Bind dev role in this worktree and create a group for drain tests.
        bind = run_keel(repo, "chat", "role", "--set", "dev", env=env)
        if bind.returncode != 0:
            report(f"agy-managed-host: bind role failed: {bind.stderr or bind.stdout}")
            return 1
        grp = run_keel(repo, "chat", "group", "create", "team", "--member", "dev", env=env)
        if grp.returncode != 0:
            report(f"agy-managed-host: group create failed: {grp.stderr or grp.stdout}")
            return 1

        # 1) Invalid --mode fails before any stateful RPC or reservation.
        bad_mode = run_keel(repo, "agy", "start", "--repo", str(repo), "--role", "dev", "--mode", "bogus", "--json", env=env)
        if bad_mode.returncode == 0:
            report(f"agy-managed-host: invalid --mode unexpectedly exited 0: stdout={bad_mode.stdout!r}")
            return 1
        if "mode" not in (bad_mode.stderr or "").lower():
            report(f"agy-managed-host: invalid --mode stderr omitted mode: {bad_mode.stderr!r}")
            return 1
        if state_file.exists():
            report("agy-managed-host: invalid --mode must not invoke agy acp")
            return 1

        # 2) Failed session/new retains starting reservation and refuses duplicate start.
        state_file.write_text(json.dumps({"sessions": {}, "calls": [], "argvLog": [], "nextBehavior": {"failNew": True}}), encoding="utf-8")
        fail_start = run_keel(repo, "agy", "start", "--repo", str(repo), "--role", "dev", "--json", env=env)
        if fail_start.returncode == 0:
            report(f"agy-managed-host: failed session/new unexpectedly exited 0: stdout={fail_start.stdout!r}")
            return 1
        if "simulated session/new failure" not in (fail_start.stderr or ""):
            report(f"agy-managed-host: failed session/new stderr omitted host error: {fail_start.stderr!r}")
            return 1
        dup_start = run_keel(repo, "agy", "start", "--repo", str(repo), "--role", "dev", "--json", env=env)
        if dup_start.returncode == 0:
            report(f"agy-managed-host: second start after pending reservation unexpectedly exited 0: stdout={dup_start.stdout!r}")
            return 1
        if "already exists" not in (dup_start.stderr or "").lower():
            report(f"agy-managed-host: second start stderr omitted already-exists reason: {dup_start.stderr!r}")
            return 1

        # Clean up reservation file via a fresh role for the main happy/negative path.
        wt2 = base / "repo-wt2"
        subprocess.run(["git", "-C", str(repo), "worktree", "add", "-b", "wt-worker", str(wt2)], check=True, capture_output=True)
        bind2 = run_keel(wt2, "chat", "role", "--set", "worker", env=env)
        if bind2.returncode != 0:
            report(f"agy-managed-host: bind worker failed: {bind2.stderr or bind2.stdout}")
            return 1

        # 3) Start managed AGY role with explicit --mode auto; verify argv safety.
        started = run_keel(wt2, "agy", "start", "--repo", str(wt2), "--role", "worker", "--mode", "auto", "--json", env=env)
        if started.returncode != 0:
            report(f"agy-managed-host: start failed: {started.stderr or started.stdout}")
            return 1
        start_data = json.loads(started.stdout)
        sid = start_data.get("sessionId")
        if not sid or start_data.get("state") != "managed" or start_data.get("mode") != "auto" or start_data.get("sandbox") is not True:
            report(f"agy-managed-host: unexpected start payload: {start_data!r}")
            return 1
        st = json.loads(state_file.read_text(encoding="utf-8"))
        last_argv = st["argvLog"][-1]
        for flag in ("acp", "--stdio", "--sandbox", "--disable-telemetry"):
            if flag not in last_argv:
                report(f"agy-managed-host: missing required ACP flag {flag!r} in {last_argv!r}")
                return 1
        if "--dangerously-skip-permissions" in last_argv:
            report(f"agy-managed-host: must never pass --dangerously-skip-permissions: {last_argv!r}")
            return 1

        # 4) Offline list succeeds with broken KEEL_AGY_BIN.
        offline_env = {**env, "KEEL_AGY_BIN": str(base / "does-not-exist")}
        listed = run_keel(wt2, "agy", "list", "--repo", str(wt2), "--json", env=offline_env)
        if listed.returncode != 0:
            report(f"agy-managed-host: offline list failed: {listed.stderr or listed.stdout}")
            return 1
        listed_data = json.loads(listed.stdout)
        worker_row = next((r for r in listed_data.get("roles", []) if r.get("role") == "worker"), None)
        if not worker_row or worker_row.get("sessionId") != sid or worker_row.get("mode") != "auto":
            report(f"agy-managed-host: offline list missing worker row: {listed_data!r}")
            return 1

        # 5) Delayed first delivery on blank session (not yet in session/list).
        d1 = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-001", "--text", "First task", "--json", env=env)
        if d1.returncode != 0:
            report(f"agy-managed-host: first deliver failed: {d1.stderr or d1.stdout}")
            return 1
        d1_data = json.loads(d1.stdout)
        if d1_data.get("state") != "delivered" or d1_data.get("sessionId") != sid:
            report(f"agy-managed-host: unexpected first deliver payload: {d1_data!r}")
            return 1

        # 6) Duplicate delivery returns already-delivered offline without spawning ACP.
        d1_dup = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-001", "--text", "First task", "--json", env=offline_env)
        if d1_dup.returncode != 0:
            report(f"agy-managed-host: duplicate deliver failed: {d1_dup.stderr or d1_dup.stdout}")
            return 1
        d1_dup_data = json.loads(d1_dup.stdout)
        if d1_dup_data.get("state") != "already-delivered":
            report(f"agy-managed-host: duplicate deliver must return already-delivered, got {d1_dup_data!r}")
            return 1

        # Offline status --record succeeds without ACP.
        receipt = run_keel(wt2, "agy", "status", "--repo", str(wt2), "--role", "worker", "--record", "rec-001", "--json", env=offline_env)
        if receipt.returncode != 0:
            report(f"agy-managed-host: offline status --record failed: {receipt.stderr or receipt.stdout}")
            return 1
        receipt_data = json.loads(receipt.stdout)
        if receipt_data.get("state") != "delivered" or receipt_data.get("sessionId") != sid:
            report(f"agy-managed-host: unexpected receipt payload: {receipt_data!r}")
            return 1

        # 7) Active per-role lock causes caller to return waiting without invoking ACP.
        chat_root = Path(
            subprocess.check_output(["git", "-C", str(wt2), "rev-parse", "--git-common-dir"], text=True).strip()
        )
        if not chat_root.is_absolute():
            chat_root = (wt2 / chat_root).resolve()
        # Locate actual keel chat store root via worker json.
        # Lock file sits next to agy-roles/worker.json as worker.json.lock.
        lock_candidates = list(base.rglob("agy-roles/worker.json"))
        if not lock_candidates:
            report("agy-managed-host: could not find agy-roles/worker.json on disk")
            return 1
        worker_json = lock_candidates[0]
        lock_file = worker_json.parent / "worker.lock"
        lock_file.write_text(json.dumps({"pid": os.getpid(), "startedAt": "2026-12-01T00:00:00Z", "operation": "deliver"}), encoding="utf-8")
        try:
            waiting = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-002", "--text", "While locked", "--json", env=offline_env)
            if waiting.returncode != 0:
                report(f"agy-managed-host: locked deliver must exit 0 with waiting, got {waiting.returncode}: {waiting.stderr or waiting.stdout}")
                return 1
            wait_data = json.loads(waiting.stdout)
            if wait_data.get("state") != "waiting" or wait_data.get("sessionId") != sid:
                report(f"agy-managed-host: locked deliver must return waiting, got {wait_data!r}")
                return 1
        finally:
            lock_file.unlink(missing_ok=True)

        # An older runner can create its lock before writing the PID.
        lock_file.touch()
        try:
            waiting = run_keel(wt2, "agy", "handover", "--role", "worker", "--note", "While publishing", "--json", env=offline_env)
            if waiting.returncode != 0:
                report(f"agy-managed-host: incomplete lock must wait, got {waiting.stderr or waiting.stdout}")
                return 1
            if json.loads(waiting.stdout).get("state") != "waiting":
                report(f"agy-managed-host: incomplete lock must wait, got {waiting.stdout}")
                return 1
            if not lock_file.is_file():
                report("agy-managed-host: incomplete legacy lock was removed")
                return 1
        finally:
            lock_file.unlink(missing_ok=True)

        with subprocess.Popen(["git", "--version"], stdout=subprocess.DEVNULL) as exited:
            exited.wait()
        dead_owner = json.dumps({"pid": exited.pid, "operation": "deliver"})
        live_owner = json.dumps({"pid": os.getpid(), "operation": "deliver"})
        stale_name = "00000000-0000-4000-8000-000000000001.json"
        replacement_name = "00000000-0000-4000-8000-000000000002.json"

        # Pause one recovery after removing the dead entry and let a contender
        # publish a complete replacement before the first process removes the directory.
        lock_file.mkdir()
        stale_entry = lock_file / stale_name
        stale_entry.write_text(dead_owner, encoding="utf-8")
        staged = lock_file.with_name("replacement")
        staged.mkdir()
        (staged / replacement_name).write_text(live_owner, encoding="utf-8")
        preload = base / "replace-stale-agy-lock.cjs"
        preload.write_text("""
const fs = require('node:fs');
const path = require('node:path');
const unlink = fs.unlinkSync;
fs.unlinkSync = (file) => {
  unlink(file);
  if (file === process.env.KEEL_TEST_STALE_OWNER) {
    const destination = path.dirname(file);
    fs.rmdirSync(destination);
    fs.renameSync(process.env.KEEL_TEST_REPLACEMENT_LOCK, destination);
  }
};
""", encoding="utf-8")
        raced_env = {
            **offline_env,
            "NODE_OPTIONS": f'--require "{preload}"',
            "KEEL_TEST_STALE_OWNER": str(stale_entry),
            "KEEL_TEST_REPLACEMENT_LOCK": str(staged),
        }
        waiting = run_keel(wt2, "agy", "handover", "--role", "worker", "--note", "While recovering", "--json", env=raced_env)
        if waiting.returncode != 0:
            report(f"agy-managed-host: stale recovery must wait for replacement, got {waiting.stderr or waiting.stdout}")
            return 1
        if json.loads(waiting.stdout).get("state") != "waiting":
            report(f"agy-managed-host: stale recovery must wait for replacement, got {waiting.stdout}")
            return 1
        replacement = lock_file / replacement_name
        if not replacement.is_file():
            report("agy-managed-host: stale cleanup removed the replacement owner's lock")
            return 1
        locked = run_keel(wt2, "agy", "list", "--json", env=offline_env)
        if locked.returncode != 0:
            report(f"agy-managed-host: offline list of held role failed: {locked.stderr or locked.stdout}")
            return 1
        if not any(row["role"] == "worker" and row["locked"] for row in json.loads(locked.stdout)["roles"]):
            report("agy-managed-host: offline list did not report the replacement lock as held")
            return 1

        replacement.write_text(dead_owner, encoding="utf-8")
        recovered = run_keel(wt2, "agy", "deliver", "--role", "worker", "--record", "rec-lock-recovery", "--text", "After recovery", "--json", env=env)
        if recovered.returncode != 0:
            report(f"agy-managed-host: dead-owner recovery failed: {recovered.stderr or recovered.stdout}")
            return 1
        if json.loads(recovered.stdout).get("state") != "delivered":
            report(f"agy-managed-host: dead-owner recovery must deliver, got {recovered.stdout}")
            return 1
        if lock_file.exists():
            report("agy-managed-host: completed recovery left a role lock behind")
            return 1

        # 8) Client-side cwd mismatch in session/list refuses BEFORE session/resume.
        st = json.loads(state_file.read_text(encoding="utf-8"))
        st["sessions"][sid]["cwdOverride"] = str(base / "other-dir")
        calls_before_mismatch = len(st["calls"])
        state_file.write_text(json.dumps(st), encoding="utf-8")
        mismatch = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-003", "--text", "Should refuse", "--json", env=env)
        if mismatch.returncode == 0:
            report("agy-managed-host: mismatched session cwd must refuse delivery")
            return 1
        st = json.loads(state_file.read_text(encoding="utf-8"))
        new_methods = [c["method"] for c in st["calls"][calls_before_mismatch:]]
        if "session/resume" in new_methods or "session/prompt" in new_methods:
            report(f"agy-managed-host: cwd mismatch must stop before resume/prompt, saw {new_methods!r}")
            return 1
        # Restore cwdOverride for remaining checks.
        del st["sessions"][sid]["cwdOverride"]
        state_file.write_text(json.dumps(st), encoding="utf-8")

        # 9) session/request_permission is cancelled and recorded as permission-blocked; replay refused.
        st = json.loads(state_file.read_text(encoding="utf-8"))
        st["nextBehavior"] = {"requestPermission": {"title": "run_command: dangerous"}}
        state_file.write_text(json.dumps(st), encoding="utf-8")
        blocked = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-004", "--text", "Needs approval", "--json", env=env)
        if blocked.returncode == 0:
            report("agy-managed-host: permission-blocked delivery must exit nonzero")
            return 1
        blocked_data = json.loads(blocked.stdout)
        if blocked_data.get("state") != "permission-blocked":
            report(f"agy-managed-host: expected permission-blocked payload, got {blocked_data!r}")
            return 1
        st = json.loads(state_file.read_text(encoding="utf-8"))
        perm_replies = [c for c in st["calls"] if c.get("method") == "permission_response"]
        if not perm_replies or perm_replies[-1].get("result", {}).get("outcome", {}).get("outcome") != "cancelled":
            report(f"agy-managed-host: expected cancelled permission response, got {perm_replies!r}")
            return 1
        replay_blocked = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-004", "--text", "Retry blocked", "--json", env=offline_env)
        if replay_blocked.returncode == 0:
            report("agy-managed-host: replay of permission-blocked claim must refuse")
            return 1

        # 10) Pending claim after mid-turn crash refuses automatic replay.
        st = json.loads(state_file.read_text(encoding="utf-8"))
        st["nextBehavior"] = {"failPrompt": True}
        state_file.write_text(json.dumps(st), encoding="utf-8")
        crashed = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-005", "--text", "Crash mid-turn", "--json", env=env)
        if crashed.returncode == 0:
            report("agy-managed-host: failed prompt must exit nonzero")
            return 1
        replay_pending = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-005", "--text", "Retry pending", "--json", env=offline_env)
        if replay_pending.returncode == 0:
            report("agy-managed-host: replay of pending claim must refuse")
            return 1

        # 11) Handover replaces sessionId, preserves history, reapplies mode, injects note once.
        ho = run_keel(wt2, "agy", "handover", "--repo", str(wt2), "--role", "worker", "--note", "HANDOVER_NOTE_99", "--json", env=env)
        if ho.returncode != 0:
            report(f"agy-managed-host: handover failed: {ho.stderr or ho.stdout}")
            return 1
        ho_data = json.loads(ho.stdout)
        sid2 = ho_data.get("sessionId")
        if not sid2 or sid2 == sid or ho_data.get("state") != "handed-over":
            report(f"agy-managed-host: unexpected handover payload: {ho_data!r}")
            return 1
        d_after_ho1 = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-006", "--text", "Post-handover 1", "--json", env=env)
        if d_after_ho1.returncode != 0:
            report(f"agy-managed-host: post-handover deliver 1 failed: {d_after_ho1.stderr or d_after_ho1.stdout}")
            return 1
        d_after_ho2 = run_keel(wt2, "agy", "deliver", "--repo", str(wt2), "--role", "worker", "--record", "rec-007", "--text", "Post-handover 2", "--json", env=env)
        if d_after_ho2.returncode != 0:
            report(f"agy-managed-host: post-handover deliver 2 failed: {d_after_ho2.stderr or d_after_ho2.stdout}")
            return 1
        st = json.loads(state_file.read_text(encoding="utf-8"))
        succ = st["sessions"][sid2]
        if succ.get("mode") != "auto":
            report(f"agy-managed-host: handover successor lost persisted mode: {succ!r}")
            return 1
        succ_prompts = succ.get("prompts", [])
        if len(succ_prompts) != 2:
            report(f"agy-managed-host: expected 2 successor prompts, got {len(succ_prompts)}: {succ_prompts!r}")
            return 1
        if "HANDOVER_NOTE_99" not in succ_prompts[0]:
            report(f"agy-managed-host: first successor prompt omitted handover note: {succ_prompts[0]!r}")
            return 1
        if "HANDOVER_NOTE_99" in succ_prompts[1]:
            report(f"agy-managed-host: second successor prompt repeated handover note: {succ_prompts[1]!r}")
            return 1

        # 12) Drain delivers an unread waking chat record to worker.
        add_m = run_keel(repo, "chat", "group", "add", "team", "worker", env=env)
        if add_m.returncode != 0:
            report(f"agy-managed-host: add worker to group failed: {add_m.stderr or add_m.stdout}")
            return 1
        post_msg = run_keel(repo, "chat", "post", "team", "@worker please verify drain", env=env)
        if post_msg.returncode != 0:
            report(f"agy-managed-host: chat post failed: {post_msg.stderr or post_msg.stdout}")
            return 1
        drained = run_keel(wt2, "agy", "drain", "--repo", str(wt2), "--role", "worker", "--json", env=env)
        if drained.returncode != 0:
            report(f"agy-managed-host: drain failed: {drained.stderr or drained.stdout}")
            return 1
        drain_data = json.loads(drained.stdout)
        deliveries = drain_data.get("deliveries", [])
        if not deliveries or deliveries[0].get("state") != "delivered":
            report(f"agy-managed-host: drain expected delivered entry, got {drain_data!r}")
            return 1

        # 13) keel tick wakes managed AGY role without Claude wakeEnded and captures structured todo result offline.
        todo_res = run_keel(repo, "chat", "todo", "team", "--assignee", "worker", "Compute AGY result", "--json", env=env)
        if todo_res.returncode != 0:
            report(f"agy-managed-host: chat todo failed: {todo_res.stderr or todo_res.stdout}")
            return 1
        todo_id = json.loads(todo_res.stdout).get("id")
        if not todo_id:
            report(f"agy-managed-host: chat todo returned no id: {todo_res.stdout!r}")
            return 1
        # Plant a fake asleep Claude CLI entry for worker to prove wakeEnded skips managed AGY roles.
        asleep_dir = worker_json.parent.parent / "asleep"
        asleep_dir.mkdir(parents=True, exist_ok=True)
        (asleep_dir / "worker.json").write_text(
            json.dumps({"role": "worker", "cli": True, "session": "claude-should-not-wake", "worktree": str(wt2)}),
            encoding="utf-8",
        )
        st = json.loads(state_file.read_text(encoding="utf-8"))
        st["nextBehavior"] = {"replyText": json.dumps({"taskId": todo_id, "result": "AGY_RESULT_42"})}
        state_file.write_text(json.dumps(st), encoding="utf-8")

        tick_res = run_keel(wt2, "tick", "--repo", str(wt2), "--json", env=env)
        if tick_res.returncode != 0:
            report(f"agy-managed-host: keel tick failed: {tick_res.stderr or tick_res.stdout}")
            return 1
        tick_data = json.loads(tick_res.stdout)
        agy_entries = tick_data.get("agy") or []
        if not any(e.get("role") == "worker" and e.get("record") == todo_id and e.get("state") == "delivered" for e in agy_entries):
            report(f"agy-managed-host: keel tick missing delivered agy entry: {tick_data!r}")
            return 1
        if any(w.get("role") == "worker" for w in (tick_data.get("woken") or [])):
            report(f"agy-managed-host: managed AGY role leaked into Claude wakeEnded: {tick_data!r}")
            return 1

        show_res = run_keel(wt2, "chat", "show", todo_id, "--json", env=offline_env)
        if show_res.returncode != 0:
            report(f"agy-managed-host: offline chat show failed: {show_res.stderr or show_res.stdout}")
            return 1
        show_data = json.loads(show_res.stdout)
        if show_data.get("delivery", {}).get("state") != "acknowledged":
            report(f"agy-managed-host: chat show expected delivery.state=acknowledged, got {show_data!r}")
            return 1
        if show_data.get("result", {}).get("text") != "AGY_RESULT_42" or show_data.get("result", {}).get("sessionId") != sid2:
            report(f"agy-managed-host: chat show missing structured AGY result, got {show_data!r}")
            return 1

        # 14) capabilities and doctor report host.managedRoles at manual for agy.
        cap_res = run_keel(wt2, "capabilities", "--target", "agy", "--json", env=offline_env)
        if cap_res.returncode != 0:
            report(f"agy-managed-host: capabilities failed: {cap_res.stderr or cap_res.stdout}")
            return 1
        cap_data = json.loads(cap_res.stdout)
        managed_cap = (cap_data.get("host") or {}).get("managedRoles") or {}
        if managed_cap.get("level") != "manual":
            report(f"agy-managed-host: capabilities host.managedRoles level is not manual: {cap_data.get('host')!r}")
            return 1
        if "keel agy" not in (managed_cap.get("command") or ""):
            report(f"agy-managed-host: capabilities host.managedRoles command omitted keel agy: {managed_cap!r}")
            return 1
        doc_res = run_keel(wt2, "--doctor", "--target", "agy", env=offline_env)
        if doc_res.returncode != 0:
            report(f"agy-managed-host: doctor exited {doc_res.returncode}: {doc_res.stderr or doc_res.stdout}")
            return 1
        if "host managedRoles: manual" not in doc_res.stdout:
            report(f"agy-managed-host: doctor output omitted host managedRoles manual line: {doc_res.stdout!r}")
            return 1
        if "keel agy" not in doc_res.stdout:
            report(f"agy-managed-host: doctor output omitted keel agy command: {doc_res.stdout!r}")
            return 1

        if _validate_shared_role_ownership(base, repo, wt2, worker_json, state_file, env) != 0:
            return 1
        if _validate_portable_managed_receipts(repo, worker_json, todo_id, offline_env) != 0:
            return 1

    print("agy-managed-host scenario passed.")
    return 0
