## Context

F1 — The installed rc.6 fingerprint begins 5dbab9c3, while the approved rc.5 fingerprint begins d7cac1ad. Codex hashes every plugin file, including release stamps. A loaded thread can show trusted for declarations alone while a fresh cwd listing shows modified. See openai/codex rust-v0.177.3 codex-rs/hooks/src/engine/plugin_trust.rs.
F2 — Existing sparse checkouts fetch .agents/plugins and plugins/keel. Claude, AGY and Codex currently share the latter. The updater compares only hooks/codex.json.

## Goals / Non-Goals

Keep routine product and skills releases outside the trusted hook tree. Preserve review whenever the trusted tree changes. Keep Bash push checks, guard decisions and context behavior. No automatic approval, persistent global edits or daemon restart.

## Decisions

D1 — Keep keel as the skills identity. Publish keel-hooks as its own marketplace entry with a separate source below the existing sparse path. Use a self-contained script bundle and independent version. Verify parity with the shared hook sources. Never forward the guard to a mutable release. Exclude hook version from product version drift checks.
D2 — Preserve native review and verify exactly one SessionStart and one PreToolUse with a real isolated Codex home. Keep the original matcher. Test a normal product change and a changed hook.
D3 — Owner selected manual migration. Detect bundled installs before replacement, explain the transition and preserve existing plugin and trust. Routine upgrades update skills only. Missing hook installations and new hook releases require explicit owner action.

## Risks / Trade-offs

Two components require explicit migration. Stale sessions can retain the old inventory. Recheck the new pair in a fresh session before relying on it. A real hook change still requires review.

## Migration Plan

Freeze writes during migration. Preserve the old source and version for rollback. Check native inventory before resuming. Restore the original pair of components and review any changed contents if reverting.
