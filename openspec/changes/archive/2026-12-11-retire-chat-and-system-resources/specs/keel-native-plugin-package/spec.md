## MODIFIED Requirements

### Requirement: The Claude plugin is the npm package

Keel's Claude plugin MUST be described by a manifest at the repository root, `.claude-plugin/plugin.json`, which declares the canonical skills and commands, and hooks equal to `plugins/keel/hooks/hooks.json` with their script paths resolved from the repository root, and whose version is the release version. Codex explicitly selects its host-compatible `plugins/keel/hooks/codex.json`. The npm package MUST ship that manifest, so that the package root is the plugin. Keel's Claude marketplace entry MUST take the plugin from the npm package `@christang/keel` at exactly the release version, MUST carry that version, and MUST NOT restate the manifest's components. The package MUST carry an extensionless executable `bin/keel` and its `npm-shrinkwrap.json`, so that the host can put `keel` on the agent's PATH and install the pinned OpenSpec dependency.

#### Scenario: One package carries the plugin and its CLI
- **WHEN** the root manifest, the npm package's file list, and the Claude marketplace entry are inspected
- **THEN** the manifest's skills and command resolve inside the repository, its hooks equal `plugins/keel/hooks/hooks.json` after resolving script paths from the root, its version is the release version, and `npm pack` includes it
- **AND THEN** the entry's source is `npm` `@christang/keel` at the release version, and the entry declares no skills, agents, or hooks

#### Scenario: The Codex-shared hooks carry no Claude-only event
- **WHEN** `plugins/keel/hooks/hooks.json` is inspected
- **THEN** it declares only SessionStart and PreToolUse and no `asyncRewake` field

#### Scenario: The packaged install carries the pinned OpenSpec
- **WHEN** an isolated Claude configuration installs Keel from the package `npm pack` produces for the tree under test, through the committed entry's shape
- **THEN** the installed plugin lists the Keel skills and both hooks, and its `node_modules/.bin/openspec` reports the version the lockfile pins

#### Scenario: A git-sourced install updates to the npm-sourced one
- **WHEN** a configuration that installed Keel from the git-sourced entry updates after the marketplace names the npm-sourced one
- **THEN** the updated plugin is the npm package's tree and carries the pinned OpenSpec

### Requirement: Codex declares executable host-compatible hook commands

The Codex plugin manifest MUST explicitly select a Codex hook configuration whose command strings include the executable, script path and arguments. It MUST retain continuity and existing guard declarations for SessionStart and PreToolUse. It MUST NOT register FileChanged, watchPaths or asyncRewake; Claude's existing manifest and hook declarations MUST remain unchanged by this Codex-specific adaptation.

#### Scenario: Native Codex discovery preserves script arguments
- **WHEN** Codex discovers the installed plugin's hooks
- **THEN** its reported commands include the declared script paths and event arguments rather than only `node`

#### Scenario: No trust is silently granted
- **WHEN** the plugin is newly installed or a hook definition changes
- **THEN** its non-managed hooks remain subject to Codex's trust review and Keel documents the manual review step

### Requirement: The review checklist loads its conditional checks on demand

The review checklist's `SKILL.md` MUST keep its base checks and MUST name four conditions:
- `Coupling: required`;
- a matching domain lens;
- a new or materially expanded skill;
- an accepted plan-mode artifact.

The criteria that apply only under those conditions MUST live in `conditional-checks.md` beside `SKILL.md`, which is read only when a condition applies.

#### Scenario: The base checklist names the conditions and not their criteria
- **WHEN** the review checklist skill is read
- **THEN** `SKILL.md` names `conditional-checks.md` and its four conditions, and holds no `## Skill change review` or `## Planning artifact funnel` section
- **AND THEN** `conditional-checks.md` holds those sections with their criteria

### Requirement: The slash menu offers what a person runs

The plugin MUST ship the four core discipline skills `align-expectations`, `debug-failure`, `review-checklist`, and `tdd-or-test-first` plus the four workflow skills `context`, `start`, `done`, and `feedback`, with no `keel-` prefix on their names, and MUST NOT ship a `handoff` skill. Each skill MUST keep its canonical portable source under `src/skills/<name>/SKILL.md` and its plugin projection under `plugins/keel/skills/<name>/SKILL.md`. `debug-failure`, `review-checklist`, and `tdd-or-test-first` MUST declare Claude-only additive `user-invocable: false` in their plugin copies so only the model invokes them. The four workflow skills (`context`, `start`, `done`, `feedback`) MUST declare both `user-invocable: false` and `disable-model-invocation: true` in their plugin copies so Claude Code's `/` menu offers only the four `/keel:*` commands and `/keel:align-expectations` without duplicates, no host model auto-invokes stateful workflow skills, and AGY users can still invoke each workflow explicitly as `/keel:<name>` without colliding with AGY built-in commands like `/context` or `/feedback`. Each workflow skill MUST name the exact `keel` CLI command its sibling `plugins/keel/commands/<name>.md` names and MUST NOT contain raw `$ARGUMENTS` syntax. `align-expectations` MUST stay user-invocable and declare an `argument-hint`. The Claude plugin MUST continue shipping the commands `context`, `start`, `done`, and `feedback`, and each command MUST name the `keel` CLI command it runs (`keel context`, `keel gate task-start`, `keel gate task-complete`, and `keel feedback`). The plugin MUST NOT ship a Markdown-to-Word skill. `keel docx` MUST print that it was retired and exit nonzero. `docs/commands.md` and `docs/commands.zh-CN.md` MUST list every Claude command and skill a person can invoke and document the four explicit workflow skills available on AGY.

#### Scenario: The plugin ships the renamed skills and the new commands
- **WHEN** the packaged plugin's skills and commands are read
- **THEN** the skills are the four discipline skills (`align-expectations`, `debug-failure`, `review-checklist`, `tdd-or-test-first`) plus the four workflow skills (`context`, `start`, `done`, `feedback`) without a `keel-` prefix, with `user-invocable: false` on the three model-only discipline skills, both `user-invocable: false` and `disable-model-invocation: true` on the four workflow skills, an `argument-hint` on `align-expectations`, and no `handoff`; each workflow skill matches its sibling command's `keel` CLI flow without `$ARGUMENTS`; the commands are `context`, `start`, `done`, and `feedback`, each naming its `keel` command; and both `claude plugin validate` and `agy plugin validate` pass on the plugin directory

#### Scenario: The retired export says so
- **WHEN** `keel docx setup` or `keel docx convert a.md` runs
- **THEN** it prints that `keel docx` was retired and exits nonzero, and installs or converts nothing

### Requirement: Keel packages an AGY native plugin manifest and root hooks alongside Claude and Codex

Keel MUST package `plugins/keel/plugin.json` and `plugins/keel/hooks.json` directly at the plugin root for Google Antigravity (AGY) without altering `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json`, or `hooks/hooks.json`, and MUST keep `plugins/keel/plugin.json` aligned with the package version.

#### Scenario: AGY root manifest and hooks are valid and version-aligned
- **WHEN** the plugin source is validated by Keel's baseline and version-alignment checks
- **THEN** `plugins/keel/plugin.json` declares name `keel` and the exact `package.json` version
- **AND THEN** `plugins/keel/hooks.json` declares a named hook with a flat `SessionStart` handler (`session-start.js`), and a grouped `PreToolUse` matcher `edit_file|write_file|run_command` using relative script paths under `./scripts/`
- **AND THEN** `scripts/bump_version.js` updates `plugins/keel/plugin.json` alongside the Claude and Codex plugin manifests

#### Scenario: AGY SessionStart hook projects context in AGY envelope format
- **WHEN** `plugins/keel/scripts/session-start.js` runs for an AGY session (`--host agy` or AGY camelCase stdin containing `conversationId` / `hookEventName: "SessionStart"`)
- **THEN** it invokes the shared Keel context projection without writing project state, falls back from `event.cwd` to `event.workspacePaths[0]` when `event.cwd` is absent, and emits `{"injectSteps": [{"systemMessage": {"systemMessage": "..."}}]}`
- **AND THEN** version comparison reads `plugins/keel/plugin.json` on AGY and omits Claude's `/reload-plugins` instruction in favor of starting a new session, while Claude and Codex sessions continue emitting `hookSpecificOutput`, reading their own manifests, and retaining `/reload-plugins` unchanged

#### Scenario: Global update gives a read-only notice for AGY without accepting --target
- **WHEN** `keel --update` runs on a machine whose AGY configuration mounts a Keel plugin
- **THEN** `keel --update` continues rejecting `--target`
- **AND THEN** it reports a read-only AGY plugin notice without mutating `~/.gemini/config/`

## REMOVED Requirements

### Requirement: AGY receives non-consuming mailbox notices at session start and before invocation

**Reason**: Automatic mailbox notices are retired.
