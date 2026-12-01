# Delta Specification: keel-native-plugin-package

## ADDED Requirements

### Requirement: AGY receives non-consuming mailbox notices at session start and before invocation
Keel MUST package an AGY mailbox notice hook (`plugins/keel/scripts/agy-mail-hook.js`) registered under both `SessionStart` and `PreInvocation` in `plugins/keel/hooks.json`. The hook MUST invoke the shared non-consuming mail notice provider (`keel mail hook user-prompt-submit`), resolve the working directory from `event.cwd` with fallback to `event.workspacePaths[0]`, gate `PreInvocation` to `invocationNum === 0` (or absent `invocationNum`) so mid-turn tool loops do not re-run the provider, deduplicate identical notices per conversation in temporary storage without writing repository or mailbox state (no watcher creation, no cursor advancement), and deliver unread notices in AGY's `{"injectSteps": [{"systemMessage": {"systemMessage": "..."}}]}` envelope without emitting Claude-only fields or `terminationBehavior: "terminate"`.

#### Scenario: AGY announces unread mail on SessionStart and PreInvocation without consuming it
- **WHEN** `plugins/keel/scripts/agy-mail-hook.js` runs for `session-start` or `pre-invocation` (`invocationNum: 0`) in a worktree bound to a role with unread mail
- **THEN** stdout contains a JSON `injectSteps` envelope whose `systemMessage.systemMessage` carries the unread notice and data-only statement
- **AND THEN** the unread message count and mailbox cursor/store files are byte-for-byte unchanged, no watcher file is created, and `terminationBehavior` is not set to `"terminate"`

#### Scenario: Mid-turn PreInvocation and duplicate notices stay quiet
- **WHEN** `agy-mail-hook.js` runs for `pre-invocation` with `invocationNum > 0`, or runs again for the same `conversationId` with unchanged unread mail
- **THEN** it exits 0 with empty stdout
- **AND WHEN** a new unread message arrives for the same `conversationId` on a subsequent turn (`invocationNum: 0`)
- **THEN** it emits the updated `injectSteps` unread notice

#### Scenario: AGY stays quiet when unbound or empty
- **WHEN** the worktree has no bound role or no unread mail
- **THEN** `agy-mail-hook.js` exits 0 with empty stdout

#### Scenario: Provider failure or timeout does not block AGY execution
- **WHEN** the notice provider fails, is missing (`ENOENT`), times out, or emits invalid JSON
- **THEN** `agy-mail-hook.js` exits 0 and emits a non-blocking `injectSteps` `systemMessage` telling the session to run `keel mail list` manually without granting authority (at most once per `conversationId` while unchanged)

#### Scenario: AGY hook falls back to workspacePaths when cwd is absent
- **WHEN** AGY hook stdin omits `cwd` (or passes an empty string) and supplies `workspacePaths: ["<worktree>"]`
- **THEN** `agy-mail-hook.js` runs the notice provider in `<worktree>`

### Requirement: Keel's repository resident protocol fits within AGY's per-file rule cap
Keel's own repository `AGENTS.md` MUST stay at or below `24,000` bytes so AGY loads the entire resident protocol and project conventions without line-boundary truncation, while preserving every normative rule and validation-enforced invariant.

#### Scenario: Repository AGENTS.md does not exceed 24,000 bytes
- **WHEN** validation inspects `AGENTS.md` in Keel's repository
- **THEN** its UTF-8 byte length is at most `24,000` bytes
- **AND THEN** all existing resident protocol checks pass

## MODIFIED Requirements

### Requirement: The slash menu offers what a person runs

The plugin MUST ship the four core discipline skills `align-expectations`, `debug-failure`, `review-checklist`, and `tdd-or-test-first` plus the six workflow skills `context`, `start`, `done`, `chat`, `shift`, and `feedback`, with no `keel-` prefix on their names, and MUST NOT ship a `handoff` skill. Each skill MUST keep its canonical portable source under `src/skills/<name>/SKILL.md` and its plugin projection under `plugins/keel/skills/<name>/SKILL.md`. `debug-failure`, `review-checklist`, and `tdd-or-test-first` MUST declare Claude-only additive `user-invocable: false` in their plugin copies so only the model invokes them. The six workflow skills (`context`, `start`, `done`, `chat`, `shift`, `feedback`) MUST declare both `user-invocable: false` and `disable-model-invocation: true` in their plugin copies so Claude Code's `/` menu offers only the six `/keel:*` commands and `/keel:align-expectations` without duplicates, no host model auto-invokes stateful workflow skills, and AGY users can still invoke each workflow explicitly as `/keel:<name>` without colliding with AGY built-in commands like `/context` or `/feedback`. Each workflow skill MUST name the exact `keel` CLI command its sibling `plugins/keel/commands/<name>.md` names and MUST NOT contain raw `$ARGUMENTS` syntax. `align-expectations` MUST stay user-invocable and declare an `argument-hint`. The Claude plugin MUST continue shipping the commands `shift`, `context`, `start`, `done`, `chat`, and `feedback`, and each command MUST name the `keel` CLI command it runs (`keel shift`, `keel context`, `keel gate task-start`, `keel gate task-complete`, `keel chat unread`, and `keel feedback`). The plugin MUST NOT ship a Markdown-to-Word skill. `keel docx` MUST print that it was retired and exit nonzero. `docs/commands.md` and `docs/commands.zh-CN.md` MUST list every Claude command and skill a person can invoke and document the six explicit workflow skills available on AGY.

#### Scenario: The plugin ships the renamed skills and the new commands
- **WHEN** the packaged plugin's skills and commands are read
- **THEN** the skills are the four discipline skills (`align-expectations`, `debug-failure`, `review-checklist`, `tdd-or-test-first`) plus the six workflow skills (`context`, `start`, `done`, `chat`, `shift`, `feedback`) without a `keel-` prefix, with `user-invocable: false` on the three model-only discipline skills, both `user-invocable: false` and `disable-model-invocation: true` on the six workflow skills, an `argument-hint` on `align-expectations`, and no `handoff`; each workflow skill matches its sibling command's `keel` CLI flow without `$ARGUMENTS`; the commands are `shift`, `context`, `start`, `done`, `chat`, and `feedback`, each naming its `keel` command; and both `claude plugin validate` and `agy plugin validate` pass on the plugin directory

#### Scenario: The retired export says so
- **WHEN** `keel docx setup` or `keel docx convert a.md` runs
- **THEN** it prints that `keel docx` was retired and exits nonzero, and installs or converts nothing

### Requirement: A skill's plugin copy carries every file of its source
For every Keel skill, the plugin copy under `plugins/keel/skills/<skill>/` MUST hold the same set of files as `src/skills/<skill>/`, and each file in the copy MUST have the same bytes as its source, except that a copy's `SKILL.md` MAY add host-specific additive frontmatter fields (`user-invocable`, `argument-hint`, and `disable-model-invocation`), which the portable source MUST NOT carry; with those lines removed, its bytes MUST equal the source's. `native-plugin-manifests` and `skill-portability-policy` MUST fail and name the file when one is missing from the copy or differs from its source by anything else.

#### Scenario: A split-out file missing from the plugin copy is caught
- **WHEN** `src/skills/review-checklist/conditional-checks.md` exists and the plugin copy lacks it
- **THEN** `native-plugin-manifests` fails, naming `conditional-checks.md`

#### Scenario: Claude-only fields stay in the plugin copy
- **WHEN** the plugin copy of `review-checklist/SKILL.md` adds `user-invocable: false` (or a workflow skill adds `user-invocable: false` and `disable-model-invocation: true`) to the source's frontmatter, and the source carries none of those additive fields
- **THEN** both checks pass, and they fail when the source carries any of those fields or the copy differs by any other line

### Requirement: Keel packages an AGY native plugin manifest and root hooks alongside Claude and Codex
Keel MUST package `plugins/keel/plugin.json` and `plugins/keel/hooks.json` directly at the plugin root for Google Antigravity (AGY) without altering `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, or `hooks/hooks.json`, and MUST keep `plugins/keel/plugin.json` aligned with the package version.

#### Scenario: AGY root manifest and hooks are valid and version-aligned
- **WHEN** the plugin source is validated by Keel's baseline and version-alignment checks
- **THEN** `plugins/keel/plugin.json` declares name `keel` and the exact `package.json` version
- **AND THEN** `plugins/keel/hooks.json` declares a named hook with flat `SessionStart` handlers (`session-start.js` and `agy-mail-hook.js`), a flat `PreInvocation` handler (`agy-mail-hook.js`), and a grouped `PreToolUse` matcher `edit_file|write_file|run_command` using relative script paths under `./scripts/`
- **AND THEN** `scripts/bump_version.js` updates `plugins/keel/plugin.json` alongside the Claude and Codex plugin manifests

#### Scenario: AGY SessionStart hook projects context in AGY envelope format
- **WHEN** `plugins/keel/scripts/session-start.js` runs for an AGY session (`--host agy` or AGY camelCase stdin containing `conversationId` / `hookEventName: "SessionStart"`)
- **THEN** it invokes the shared Keel context projection without writing project state, falls back from `event.cwd` to `event.workspacePaths[0]` when `event.cwd` is absent, and emits `{"injectSteps": [{"systemMessage": {"systemMessage": "..."}}]}`
- **AND THEN** version comparison reads `plugins/keel/plugin.json` on AGY and omits Claude's `/reload-plugins` instruction in favor of starting a new session, while Claude and Codex sessions continue emitting `hookSpecificOutput`, reading their own manifests, and retaining `/reload-plugins` unchanged

#### Scenario: Global update gives a read-only notice for AGY without accepting --target
- **WHEN** `keel --update` runs on a machine whose AGY configuration mounts a Keel plugin
- **THEN** `keel --update` continues rejecting `--target`
- **AND THEN** it reports a read-only AGY plugin notice without mutating `~/.gemini/config/`
