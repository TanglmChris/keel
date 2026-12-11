"""Validation of historical lease safety, language projection, and retained feedback."""

from __future__ import annotations

import json
import subprocess
import tempfile
from pathlib import Path

from validation import registry
from validation.common import (
    PLUGIN_ROOT,
    ROOT,
    chat_scratch_group,
    chat_worktree,
    mailbox_common_dir,
    report,
    run_keel,
    run_session_start_hook,
    session_start_context,
    write_authorize_config,
    write_text,
)


def validate_collected_feedback_is_recorded_scenario() -> int:
    """Feedback from rtl_ppa_prj sessions on 2026-10-05 reaches Keel's surfaces.

    The codex catalog warns that a run can exit non-zero after its products
    exist, the general pitfalls warn against `pkill -f`, the bundled hardware
    lens names tools that silently accept a missing signal, and the tdd skill
    advises a `Fails with:` literal every red of the check shares.
    """
    label = "collected-feedback-is-recorded:"
    with tempfile.TemporaryDirectory(prefix="keel-feedback-") as raw:
        repo = Path(raw)
        subprocess.run(["git", "init", "-q"], cwd=repo, check=True)
        shown = run_keel(repo, "agents", "codex").stdout or ""
    for needle in ("result file", "non-zero", "pkill -f"):
        if needle not in shown:
            report(f"{label} `keel agents codex` does not mention {needle!r}.")
            return 1
    lens = (ROOT / "assets/lenses/hardware.md").read_text(encoding="utf-8")
    if "silently" not in lens or "missing signal" not in lens:
        report(f"{label} the hardware lens does not name tools that silently accept a missing signal.")
        return 1
    skill = (ROOT / PLUGIN_ROOT / "skills/tdd-or-test-first/SKILL.md").read_text(encoding="utf-8")
    if "Fails with:" not in skill or "every red" not in skill:
        report(f"{label} the tdd skill does not advise a Fails with: literal every red shares.")
        return 1
    if "collected-feedback-is-recorded" not in {name for name, _ in registry.SCENARIOS}:
        report(f"{label} scenario is not registered.")
        return 1
    report("collected-feedback-is-recorded scenario passed.")
    return 0


def validate_retired_resource_leases_scenario() -> int:
    """Retired resource commands leave even expired historical data alone."""
    label = "retired-resource-leases:"
    with tempfile.TemporaryDirectory(prefix="keel-retired-resource-") as raw:
        a, b, env = chat_scratch_group(Path(raw))
        root = mailbox_common_dir(a) / "keel-chat"
        leases = root / "locks"
        for key, expiry in (("lab-tool", "2099-01-01T00:00:00Z"), ("old-tool", "2000-01-01T00:00:00Z")):
            write_text(leases / (key + ".json"), json.dumps({
                "resource": key, "holder": "integ", "worktree": str(a),
                "expires": expiry, "note": "historical", "waiters": [{"role": "sweep"}],
            }))

        def snapshot() -> dict:
            return {f.relative_to(root): f.read_bytes() if f.is_file() else None for f in root.rglob("*")}

        before = snapshot()
        for args in (("acquire", "lab-tool", "--for", "2h", "--note", "example"),
                     ("release", "lab-tool"), ("acquire", "new-tool", "--for", "1h", "--note", "example")):
            result = run_keel(a, "lock", *args, env=env)
            if result.returncode != 2:
                report(f"{label} expected exit 2 for {args}, got {result.returncode}: {result.stderr}")
                return 1
            if "local resource leases are retired" not in result.stderr:
                report(f"{label} retirement diagnostic missing for {args}: {result.stderr}")
                return 1
        result = run_keel(b, "lock", "list", "--json", env=env)
        if result.returncode != 0 or json.loads(result.stdout) != {"branchLocks": []}:
            report(f"{label} branch-only listing failed: {result.stdout} {result.stderr}")
            return 1
        checked = run_keel(a, "shift", "check", "--json", env=env)
        if checked.returncode != 2:
            report(f"{label} retired shift check did not exit 2: {checked.returncode}")
            return 1
        if "retired" not in checked.stderr:
            report(f"{label} retired shift check omitted the diagnostic: {checked.stderr}")
            return 1
        if checked.stdout:
            report(f"{label} retired shift check produced unexpected output: {checked.stdout}")
            return 1
        if snapshot() != before:
            report(f"{label} local state changed")
            return 1
    report("retired-resource-leases scenario passed.")
    return 0


def validate_owner_language_scenario() -> int:
    """Issue #305: a declared owner language is restated where replies are written."""
    label = "owner-language:"
    protocol = (ROOT / "AGENTS.md").read_text(encoding="utf-8")
    if "declares `owner_language:`" not in protocol:
        report(f"{label} AGENTS.md does not make a declared owner_language binding.")
        return 1
    with tempfile.TemporaryDirectory(prefix="keel-owner-language-") as raw:
        base = Path(raw)
        rtl, verify, env = chat_scratch_group(base)
        loose = chat_worktree(rtl, base / "loose")
        for tree in (rtl, loose):
            write_text(tree / "openspec/specs/.keep", "")
            write_authorize_config(tree, "owner_language: zh\n")

        def projection(cwd: Path) -> str:
            result = run_session_start_hook(
                cwd, {"hook_event_name": "SessionStart", "source": "startup", "cwd": str(cwd)},
                keel_cli=f'node "{ROOT / "bin" / "keel.js"}"',
            )
            return session_start_context(result) or ""

        unbound = projection(loose)
        if "中文" not in unbound:
            report(f"{label} the session projection in an unbound worktree does not restate the language: {unbound!r}")
            return 1
        if "structured-choice" not in unbound:
            report(f"{label} the restated rule does not cover structured-choice options: {unbound!r}")
            return 1
        context = json.loads(run_keel(loose, "context", "--json", env=env).stdout)
        if context.get("ownerLanguage") != "zh":
            report(f"{label} keel context carries ownerLanguage {context.get('ownerLanguage')!r}.")
            return 1
        bound = projection(rtl)
        if "中文" not in bound or "worktree role: rtl" not in bound:
            report(f"{label} a bound role's projection omitted its language or identity: {bound!r}")
            return 1
        write_authorize_config(loose, "owner_language: Chinese!\n")
        broken = json.loads(run_keel(loose, "context", "--json", env=env).stdout)
        if not any("owner_language" in w for w in broken.get("warnings", [])):
            report(f"{label} a malformed owner_language is not reported: {broken.get('warnings')!r}")
            return 1
        if "ownerLanguage" in broken:
            report(f"{label} a malformed owner_language is still carried: {broken.get('ownerLanguage')!r}")
            return 1
        if "Owner language" in projection(loose):
            report(f"{label} a malformed owner_language still adds a language line.")
            return 1
    report("owner-language scenario passed.")
    return 0
