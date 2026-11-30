## MODIFIED Requirements

### Requirement: Keel packages an AGY native plugin manifest and root hooks alongside Claude and Codex
Keel MUST package `plugins/keel/plugin.json` and `plugins/keel/hooks.json` directly at the plugin root for Google Antigravity (AGY) without altering `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, or `hooks/hooks.json`, and MUST keep `plugins/keel/plugin.json` aligned with the package version.

#### Scenario: AGY root manifest and hooks are valid and version-aligned
- **WHEN** the plugin source is validated by Keel's baseline and version-alignment checks
- **THEN** `plugins/keel/plugin.json` declares name `keel` and the exact `package.json` version
- **AND THEN** `plugins/keel/hooks.json` declares a named hook with flat `SessionStart` handler and grouped `PreToolUse` matcher `edit_file|write_file|run_command` using relative script paths under `./scripts/`
- **AND THEN** `scripts/bump_version.js` updates `plugins/keel/plugin.json` alongside the Claude and Codex plugin manifests

#### Scenario: AGY SessionStart hook projects context in AGY envelope format
- **WHEN** `plugins/keel/scripts/session-start.js` runs for an AGY session (`--host agy` or AGY camelCase stdin containing `conversationId` / `hookEventName: "SessionStart"`)
- **THEN** it invokes the shared Keel context projection without writing project state, falls back from `event.cwd` to `event.workspacePaths[0]` when `event.cwd` is absent, and emits `{"injectSteps": [{"systemMessage": {"systemMessage": "..."}}]}`
- **AND THEN** version comparison reads `plugins/keel/plugin.json` on AGY and omits Claude's `/reload-plugins` instruction in favor of starting a new session, while Claude and Codex sessions continue emitting `hookSpecificOutput`, reading their own manifests, and retaining `/reload-plugins` unchanged

#### Scenario: Global update gives a read-only notice for AGY without accepting --target
- **WHEN** `keel --update` runs on a machine whose AGY configuration mounts a Keel plugin
- **THEN** `keel --update` continues rejecting `--target`
- **AND THEN** it reports a read-only AGY plugin notice without mutating `~/.gemini/config/`
