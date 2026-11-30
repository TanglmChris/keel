## MODIFIED Requirements

### Requirement: AGY is a first-class CLI target sharing Codex's repository surface
Keel MUST accept `--target agy` across `capabilities`, `project`, `--init`, `--install`, `--check`, `--doctor`, `--clear`, `--uninstall`, and `scripts/install_to_repo.py`, writing and checking `AGENTS.md` and `.agents/skills/openspec-*` while reporting AGY-specific plugin configuration and honest capability levels. For `--target agy`, doctor MUST always inspect `.agents/skills` (never falling back to legacy `.codex/skills` or `$CODEX_HOME/prompts`), MUST report missing `.agents/skills/openspec-*` honestly when only legacy `.codex/skills/openspec-*` exists, and MUST name `--target agy` rather than `--target codex` in AGY remediation messages.

#### Scenario: Capabilities and projection report AGY honestly
- **WHEN** `keel capabilities --target agy --json` or `keel project --target agy --event startup --json` runs
- **THEN** both exit 0 with `target: "agy"`
- **AND THEN** core continuity/gate/worktree capabilities remain `manual`, compaction remains `manual`, and write-guard diagnostics remain `advisory` naming `edit_file`, `write_file`, and `run_command`

#### Scenario: Init, install, check, doctor, and uninstall support AGY without mutating global config
- **WHEN** `keel --init --target agy`, `keel --check --target agy`, `keel --doctor --target agy`, and `keel --uninstall --target agy --dry-run` run on a repository
- **THEN** `--init` writes `AGENTS.md` and `.agents/skills/openspec-*` without creating `.claude/`
- **AND THEN** `--doctor --target agy` inspects workspace `.agents/plugins/` / `.agents/plugins.json` and global AGY plugin config (`~/.gemini/config/plugins.json`, `~/.gemini/config/plugins/`, `~/.gemini/config/config.json`, overridable via `KEEL_AGY_CONFIG_DIR`) read-only, reports missing `agy` CLI without failing, lists `Target capabilities (agy):`, and emits AGY-specific workflow/remediation wording without leaking `--target codex`
- **AND THEN** `--uninstall --target agy` states that `AGENTS.md` and `.agents/skills` are shared with Codex and DSH while leaving `.claude/` surfaces intact

#### Scenario: Legacy OpenSpec 1.6 repository reports missing AGY skills honestly without Codex prompt leakage
- **WHEN** a repository contains legacy `.codex/skills/openspec-*` and no `.agents/skills/openspec-*`, and `keel --doctor --target agy` runs
- **THEN** doctor reports `OpenSpec action skills: missing` under `.agents/skills` and notes that legacy `.codex/skills` is not read by AGY
- **AND THEN** doctor does not report `.codex/skills` as `ok`, does not check `$CODEX_HOME/prompts`, and names `--target agy` rather than `--target codex` in remediation lines
