# Proposal: AGY Native Single-Session Adapter

## Why

Google Antigravity (AGY) is a first-class coding-agent host that supports native plugins (`plugin.json` + `hooks.json`), lifecycle hooks (`SessionStart`, `PreToolUse`), `AGENTS.md` rules, and `.agents/skills/` progressive disclosure. Today Keel ships native plugin manifests and hooks only for Claude Code and Codex, and CLI targets only for `claude`, `codex`, `opencode`, and `dsh`. Projects adopting AGY (starting with `kaiwu-ip`) cannot run a complete single-session Keel discipline loop (startup projection, Touch write guard, push-branch guard, and `--target agy` diagnostics) without manual workarounds.

## What Changes

1. **AGY native plugin packaging in `plugins/keel/`** (non-breaking alongside `.claude-plugin/` and `.codex-plugin/`):
   - Add `plugins/keel/plugin.json` and `plugins/keel/hooks.json` directly at the plugin root (AGY native plugins do not run extension staging for `hooks/hooks.json`).
   - Declare named hook `"keel"` with flat `SessionStart` handler and grouped `PreToolUse` matcher `edit_file|write_file|run_command` using relative script paths (`./scripts/session-start.js --host agy`, `./scripts/pretooluse-guard.js --host agy`) so older and current AGY versions both execute without warnings.
   - Extend `scripts/validation/baseline.py`, `scripts/validation/hosts.py`, and `scripts/bump_version.js` so `plugins/keel/plugin.json` stays version-aligned with `package.json` and packaged cleanly.
2. **AGY hook protocol compatibility** (reusing existing scripts):
   - Adapt `plugins/keel/scripts/session-start.js` to detect AGY (`--host agy` or camelCase `conversationId` / `hookEventName`), read plugin root `plugin.json` version on AGY without regressing Claude/Codex remedies, and emit `{"injectSteps": [{"systemMessage": {"systemMessage": "..."}}]}`.
   - Adapt `plugins/keel/scripts/pretooluse-guard.js` to accept AGY's `toolCall: {id, name, args}` payload for `edit_file`/`write_file` (`args.Path`) and `run_command` (`args.CommandLine`), emit empty stdout on pass-through (deferring safely to AGY's default permission system), emit `{"decision": "deny", "reason": "..."}` for out-of-Touch edits and unauthorized pushes, and emit `{"decision": "force_ask", "reason": "..."}` for `push-protected` branches.
   - Extend `src/core/gates.js` so passing `keel gate task-start --target agy` writes `keel/guard.json` by default unless `--no-guard` is passed (matching `claude`).
3. **CLI `--target agy` and honest diagnostics**:
   - Accept `agy` in `bin/keel.js`, `src/core/capabilities.js`, `src/core/projection.js`, and `scripts/install_to_repo.py` for `--init`, `--install`, `--check`, `--doctor`, `--clear`, `--uninstall`, `capabilities`, and `project`.
   - Reuse the repository surface `AGENTS.md` + `.agents/skills/openspec-*` (shared with `codex`/`dsh`).
   - Add AGY-specific checks in `keel --doctor --target agy` (inspecting `~/.gemini/config/plugins.json`, `~/.gemini/config/plugins/`, `~/.gemini/config/config.json`, `.agents/plugins/`, and `.agents/plugins.json`, while keeping capability levels honest at `manual`/`advisory`).
   - Keep `keel --update` rejecting `--target` (D2) and add a read-only AGY notice when local AGY configuration mounts the Keel plugin, without mutating `~/.gemini/config/`.
4. **Protocol/doc alignment and live 4-arm AGY verification**:
   - Update invalidated wording in `assets/bootstrap/AGENTS.md`, `AGENTS.md`, `README.md`, and `README.zh-CN.md`.
   - Prove the full single-session loop with deterministic validation scenarios (`scripts/validation/agy.py`), `validate_plugin.py --all`, and live 4-arm AGY behavioral verification.

## Capabilities

### Modified Capabilities
- `keel-native-plugin-package`: Add AGY native plugin root manifest (`plugins/keel/plugin.json`), AGY root hook declaration (`plugins/keel/hooks.json`), AGY `SessionStart` protocol support, version alignment, and read-only AGY update notice.
- `keel-touch-write-guard`: Add AGY `PreToolUse` protocol support (`edit_file`/`write_file`/`run_command`, empty-stdout pass-through, `deny`, `force_ask` for `push-protected`) and default `guard.json` creation on passing `keel gate task-start --target agy`.
- `keel-target-surface-diagnostics`: Add `--target agy` across CLI commands, `install_to_repo.py`, `capabilities`, `projection`, and `doctor` (inspecting AGY plugin config paths with honest `manual`/`advisory` capability levels).

## Impact

- **Non-goals**: Multi-role orchestration, AGY chat/mailbox wake hooks, IDE/2.0-only unprobed write tool names, and automatic writes to `~/.gemini/config/`.
- **Compatibility**: Existing Claude (`.claude-plugin/`) and Codex (`.codex-plugin/`, `hooks/codex.json`) plugin layouts, hook protocols, and CLI targets remain unchanged and regression-tested.
