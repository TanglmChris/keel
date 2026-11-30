## ADDED Requirements

### Requirement: AGY is a first-class CLI target sharing Codex's repository surface
Keel MUST accept `--target agy` across `capabilities`, `project`, `--init`, `--install`, `--check`, `--doctor`, `--clear`, `--uninstall`, and `scripts/install_to_repo.py`, writing and checking `AGENTS.md` and `.agents/skills/openspec-*` while reporting AGY-specific plugin configuration and honest capability levels.

#### Scenario: Capabilities and projection report AGY honestly
- **WHEN** `keel capabilities --target agy --json` or `keel project --target agy --event startup --json` runs
- **THEN** both exit 0 with `target: "agy"`
- **AND THEN** core continuity/gate/worktree capabilities remain `manual`, compaction remains `manual`, and write-guard diagnostics remain `advisory` naming `edit_file`, `write_file`, and `run_command`

#### Scenario: Init, install, check, doctor, and uninstall support AGY without mutating global config
- **WHEN** `keel --init --target agy`, `keel --check --target agy`, `keel --doctor --target agy`, and `keel --uninstall --target agy --dry-run` run on a repository
- **THEN** `--init` writes `AGENTS.md` and `.agents/skills/openspec-*` without creating `.claude/`
- **AND THEN** `--doctor --target agy` inspects workspace `.agents/plugins/` / `.agents/plugins.json` and global AGY plugin config (`~/.gemini/config/plugins.json`, `~/.gemini/config/plugins/`, `~/.gemini/config/config.json`, overridable via `KEEL_AGY_CONFIG_DIR`) read-only, reports missing `agy` CLI without failing, and lists `Target capabilities (agy):`
- **AND THEN** `--uninstall --target agy` states that `AGENTS.md` and `.agents/skills` are shared with Codex and DSH while leaving `.claude/` surfaces intact
