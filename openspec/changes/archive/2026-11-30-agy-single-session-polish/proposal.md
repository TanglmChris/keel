# Proposal: AGY Single-Session Polish

## Why

The initial AGY native adapter (`5.232.0` on `agy/native-adapter`) established the core single-session loop (root `plugin.json`/`hooks.json`, `SessionStart` projection, `PreToolUse` Touch/push guard, and `--target agy`). Real-session verification on `agy 1.5.20` inside Keel's own repository surfaced four concrete single-session gaps that should be closed before landing `5.232.0` to `main`:

1. **Legacy OpenSpec 1.6 false-positive and Codex leakage in `keel --doctor --target agy`**: Because `--target agy` reuses `parsed.target = "codex"`, any repository with legacy `.codex/skills/openspec-*` and no `.agents/skills/openspec-*` (including Keel's own repo) falls into `codexOpenSpecLayout() === "legacy"`. Doctor then falsely reports `OpenSpec action skills: ok - 5/5 under .codex/skills` (which AGY never reads), leaks `$CODEX_HOME/prompts` as missing, and prints `--target codex` / `Codex's workflows` remediation lines.
2. **Claude-specific `/reload-plugins` wording on AGY `SessionStart` drift**: `plugins/keel/scripts/session-start.js` still recommends `/reload-plugins` when runtime versions disagree on AGY, even though `/reload-plugins` is a Claude Code slash command.
3. **Missing `.agents/skills/openspec-*` in Keel's own repository**: Keel's own repo only carries `.claude/skills` and legacy `.codex/skills`, so AGY sessions working in Keel itself discover zero `openspec-*` skills.
4. **Incomplete secondary AGY documentation**: `docs/updating.md`, `docs/commands.md`, and `docs/commands.zh-CN.md` omit AGY behavior (read-only `--update` notice, plugin `commands/` not loaded by AGY).

## What Changes

1. **Honest AGY OpenSpec surface diagnostics in `bin/keel.js`**:
   - For `host === "agy"`, always resolve OpenSpec skills under `.agents/skills` (never legacy `.codex/skills`) and treat workflows as skills-only (never checking `$CODEX_HOME/prompts`).
   - When `.agents/skills/openspec-*` is absent while legacy `.codex/skills/openspec-*` exists, report `OpenSpec action skills: missing` under `.agents/skills` and explicitly state that legacy `.codex/skills` is not read by AGY, naming `keel --init --target agy`.
   - Use `host` (e.g., `agy`) rather than rewritten `target` (`codex`) in `bootstrap`, `protocol`, `OpenSpec commands`, and `overlay` remediation text so AGY diagnostics never leak `--target codex` or `Codex's workflows`.
2. **AGY-accurate `SessionStart` drift wording and `workspacePaths` fallback in `plugins/keel/scripts/session-start.js`**:
   - On AGY, version-drift notices state that an updated plugin applies at the next session start without naming `/reload-plugins`, while non-AGY hosts retain the existing `/reload-plugins` wording unchanged.
   - Fall back from `event.cwd` to `event.workspacePaths[0]` before `process.cwd()` when `event.cwd` is absent on AGY.
3. **Repository `.agents/skills/openspec-*` and AGY secondary documentation**:
   - Add OpenSpec 1.14 action skills with `5.232.0` Keel overlays under `.agents/skills/openspec-*` in Keel's own repository while preserving existing `.codex/skills/openspec-*` untouched for legacy test compatibility.
   - Document AGY in `docs/updating.md`, `docs/commands.md`, `docs/commands.zh-CN.md`, and `keel/CHANGELOG.md` (`5.232.0`).

## Capabilities

### Modified Capabilities
- `keel-target-surface-diagnostics`: Enforce AGY-specific `.agents/skills` OpenSpec skill/command/overlay diagnostics (never falling back to `.codex/skills` or `$CODEX_HOME/prompts`, never leaking `--target codex`), and document AGY in `docs/commands.md`, `docs/commands.zh-CN.md`, and `docs/updating.md`.
- `keel-native-plugin-package`: Emit AGY-accurate `SessionStart` version-drift wording without Claude's `/reload-plugins` and fall back to `event.workspacePaths[0]` when `event.cwd` is absent.

## Impact

- **Non-goals**: Splitting Keel's own root `AGENTS.md` (29.9 KB > AGY's 24 KB per-file rule cap; consumer repos use 1.7 KB `assets/bootstrap/AGENTS.md` and are unaffected, while many validation tests assert exact wording inside root `AGENTS.md` — tracked as a separate follow-up), Phase 2 multi-role AGY orchestration/mailbox hooks/shift/external agent catalog (`keel agents`), and IDE/2.0-only unprobed tool names.
- **Compatibility**: Claude Code, Codex (both `.agents/skills` and legacy OpenSpec 1.6 `.codex/skills`), OpenCode, and DSH behavior and regression suites remain unchanged.
