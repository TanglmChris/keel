## MODIFIED Requirements

### Requirement: The Claude plugin is the npm package

The npm package MUST be the Claude plugin and ship its root `.claude-plugin/plugin.json`, extensionless executable `bin/keel` and `npm-shrinkwrap.json`. The Claude marketplace MUST select `@christang/keel` at the exact release version, carry that version and avoid restating manifest components.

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

#### Scenario: Package manifests preserve native hook paths

- **WHEN** Claude or Codex loads the packaged plugin
- **THEN** the Claude root manifest at the release version declares the canonical skills and commands and the same hooks as `plugins/keel/hooks/hooks.json` with paths resolved from repository root, while Codex selects `plugins/keel/hooks/codex.json`. The executable and shrinkwrap supply the CLI and pinned OpenSpec.

### Requirement: Each release updates the directory branch

Build the Claude directory tree locally from npm-published files. Keep exactly the scripts the shipped code runs. The tree MUST carry the renamed root manifest and square PNG icon. The release job MUST push the tree to `claude-directory` and name its commit in release notes. Keel MUST NOT submit the plugin to the directory.

#### Scenario: The tree is the package with the directory's name
- **WHEN** `scripts/directory_tree.js` builds into an empty directory
- **THEN** the tree holds exactly the files `npm pack` publishes, less the scripts only development uses, plus `.claude-plugin/plugin.json` and `.claude-plugin/icon.png`
- **AND THEN** its manifest is the root manifest with `name` set to `keel-openspec`, `homepage` set to the repository, and `privacyPolicyUrl` set to the repository's privacy policy, every skill, agent, and hook path in it resolves inside the tree, and the repository's root manifest still names `keel`

#### Scenario: Each release advances the directory branch
- **WHEN** `scripts/directory_branch.js` runs for a version and commit against an origin
- **THEN** origin's `claude-directory` gains one commit whose tree is the directory tree and whose message names the version and commit, starting the branch when it does not exist
- **AND THEN** running it again with an unchanged tree adds no commit

#### Scenario: The release notes name the branch commit
- **WHEN** the release job creates the release for a landed version
- **THEN** it runs `scripts/directory_branch.js` for that version and the tag's commit, and the notes name `keel-openspec`, the `claude-directory` branch, and the commit it printed

#### Scenario: Directory metadata preserves both plugin names

- **WHEN** the directory tree is generated
- **THEN** set its root `.claude-plugin/plugin.json` name to `keel-openspec`, homepage to the repository, and privacyPolicyUrl to its PRIVACY.md. Write the square PNG to `.claude-plugin/icon.png`. Keep the repository manifest named `keel`.

### Requirement: Project setup declares Claude plugin auto-update

For Claude setup, init and install MUST merge `extraKnownMarketplaces.keel-marketplace` with the repository source and `autoUpdate: true` into project `.claude/settings.json`. Preserve other settings, any existing entry's source and explicit autoUpdate value. Uninstall removes only the exact generated entry. Doctor reports declared on, off or absent and leaves actual host behavior unverified.

#### Scenario: Init declares auto-update
- **WHEN** `keel --init --target claude` runs in a repository with no `.claude/settings.json`
- **THEN** the file declares `keel-marketplace` with the Keel repository as its source and `autoUpdate: true`

#### Scenario: Existing settings are kept
- **WHEN** `.claude/settings.json` already holds other settings, or a `keel-marketplace` entry with its own source or `autoUpdate: false`
- **THEN** install keeps those settings, that source, and that `false`
- **AND THEN** running install again changes nothing

#### Scenario: Uninstall removes only Keel's entry
- **WHEN** `keel --uninstall --target claude` runs
- **THEN** an entry equal to Keel's is removed, and one the project changed is kept

#### Scenario: Doctor reports the declaration
- **WHEN** `keel --doctor --target claude` runs
- **THEN** a `plugin auto-update` line reports declared on, declared off by the project, or not declared with the command that declares it

#### Scenario: Other targets are untouched
- **WHEN** `keel --init --target codex` runs
- **THEN** no `.claude/settings.json` is written

### Requirement: One owner-run update covers every installed Keel component

`keel --update` MUST update the global CLI, then installed Claude and Codex Keel plugins using their native commands. Report one line per component with versions, activation and any remaining owner step. An absent host or plugin reports absent and succeeds. Exit nonzero only if a step that ran failed. Dry-run prints each planned command and runs none. Hooks and projections MUST NOT invoke this behavior.

#### Scenario: Both plugins are updated and each line says when it applies
- **WHEN** `claude` and `codex` both report Keel installed at an older version, from a Git marketplace, and `keel --update` runs
- **THEN** each host's documented update commands run once, in order, after the CLI update
- **AND THEN** the output carries one line per component naming the old and new version, that the Claude plugin applies to running sessions at their next hook call with skills and agents after `/reload-plugins`, and that the Codex plugin applies at the next hook call

#### Scenario: An absent host is not a failure
- **WHEN** `codex` does not resolve, or reports no Keel plugin
- **THEN** the Codex line reads `absent`, no Codex command runs, and the exit status reflects only the steps that ran

#### Scenario: A local Codex marketplace is reported, not re-pointed
- **WHEN** Codex reports the Keel marketplace with a non-Git source
- **THEN** the Codex line reads `manual`, names the source path and `codex plugin marketplace add TanglmChris/keel --ref main --sparse .agents/plugins --sparse plugins/keel`, and no marketplace command runs

#### Scenario: Changed Codex hook definitions are named
- **WHEN** the new Codex plugin's `hooks/codex.json` differs from the installed one
- **THEN** the Codex line says Codex will ask for review in `/hooks` before the changed hooks run

#### Scenario: A failed host step fails the command and says which
- **WHEN** a host update command exits nonzero
- **THEN** that component's line reads `failed` with the command, the other components still report, and `keel --update` exits nonzero

#### Scenario: A dry run runs nothing
- **WHEN** `keel --update --dry-run` runs
- **THEN** it prints the planned CLI and host commands and invokes no host command and no install

#### Scenario: A failed Codex refresh is retried once
- **WHEN** `codex plugin marketplace upgrade` fails once and then succeeds
- **THEN** it runs twice, `codex plugin add` runs once, the Codex line reports the new version, and `keel --update` exits 0

#### Scenario: A lasting Codex refresh failure names the sparse remedy
- **WHEN** `codex plugin marketplace upgrade` fails on both attempts
- **THEN** it runs twice, `codex plugin add` does not run, the Codex line reads `failed` and names `sparse_paths`, `.agents/plugins` and `plugins/keel`, and `keel --update` exits nonzero

#### Scenario: A hung host query is a failure, not an absent host
- **WHEN** `codex plugin list --json` does not return within the query limit and Codex's config and cache show no Keel install
- **THEN** the Codex line reads `failed`, names `codex plugin list --json` and the limit, does not read `absent`, no Codex update command runs, the Claude line still reports, and `keel --update` exits nonzero

#### Scenario: A hung query does not stop an update Codex's own state can carry
- **WHEN** `codex plugin list --json` does not return within the query limit, Codex's `config.toml` declares `[marketplaces.keel-marketplace]` with `source_type = "git"`, and its plugin cache holds Keel 5.0.0
- **THEN** `codex plugin marketplace upgrade keel-marketplace` and `codex plugin add keel@keel-marketplace` each run once, and the Codex line reports `5.0.0 -> 5.1.0` read from the plugin cache and says `codex plugin list --json` did not answer
- **AND THEN** `keel --update` exits 0

#### Scenario: A failed Claude refresh is retried once
- **WHEN** `claude plugin marketplace update` fails once and then succeeds
- **THEN** it runs twice, `claude plugin update` runs once, the Claude line reports the new version, and `keel --update` exits 0

#### Scenario: A lasting Claude refresh failure says so with the host's error
- **WHEN** `claude plugin marketplace update` fails on both attempts
- **THEN** it runs twice, `claude plugin update` does not run, the Claude line reads `failed`, says it failed twice and carries the host's last stderr line, and `keel --update` exits nonzero

#### Scenario: A failed host step names the host's error
- **WHEN** `claude plugin update` exits 1 after writing to stderr
- **THEN** it runs once and the Claude line reads `failed`, naming the command, `exited 1`, and the last stderr line

#### Scenario: A query that times out once is retried
- **WHEN** `codex plugin list --json` exceeds the query limit once and then answers
- **THEN** the Codex plugin is updated, its line reports the new version, and `keel --update` exits 0
- **AND THEN** a query that exceeds the limit on both attempts runs twice and the Codex line reads `failed`, saying it timed out twice and naming the limit

#### Scenario: A version the registry does not serve yet is pending, not failed
- **WHEN** `claude plugin update` exits 1 with `E404 No match found for version 5.2.0` and `npm view @christang/keel version` answers 5.1.0
- **THEN** the Claude line reads `pending`, names 5.2.0 and 5.1.0, says to rerun `keel --update` in a few minutes, and does not read `failed`
- **AND THEN** the CLI line names 5.1.0 as the npm registry's latest, the Codex line still reports, and `keel --update` exits 0

#### Scenario: An E404 the registry cannot explain stays a failure
- **WHEN** `claude plugin update` exits 1 with `E404 No match found for version 5.2.0` and `npm view @christang/keel version` answers 5.2.0, or exits nonzero
- **THEN** the Claude line reads `failed` with the host's error, and `keel --update` exits nonzero

#### Scenario: An install that did not take is not reported as updated
- **WHEN** the global prefix holds 5.0.0, `keel --update` packs 5.1.0, and `npm install -g` exits 0 leaving the prefix at 5.0.9
- **THEN** the CLI line reads `failed`, names the prefix's `package.json` and `5.0.9`, and the command exits nonzero
- **AND THEN** when the install leaves 5.1.0, the line reads `updated 5.0.0 -> 5.1.0`, its before version read from the prefix rather than from the running copy

#### Scenario: Plugin queries distinguish absence from failure

- **WHEN** a resolved host is queried with `plugin list --json`
- **THEN** allow 30 seconds per query and retry a timeout once. Report failed on a second timeout, nonzero exit, or missing JSON, naming the command and cause and the limit for a timeout.

#### Scenario: Codex can update from verified Git cache state

- **WHEN** the Codex query fails and its config.toml declares a Git Keel marketplace with an installed Keel plugin cache
- **THEN** update from that state and report versions from the cache. A non-Git source instead reports manual, names the source and remedy, and keeps its configuration.

#### Scenario: Marketplace refresh failures report their remedies

- **WHEN** the Claude or Codex marketplace refresh fails
- **THEN** retry once. A twice-failed Claude refresh reports failed and both failures. A twice-failed Codex refresh names `.agents/plugins` and `plugins/keel` as sparse_paths beneath `[marketplaces.keel-marketplace]`. The remedy uses `--sparse .agents/plugins --sparse plugins/keel` to cover the actual catalog and its named plugin source. A nonzero host step reports the exit status and last stderr line when present.

#### Scenario: Codex announces hook review after an update

- **WHEN** the installed and replacement plugin define different hooks
- **THEN** the Codex line says Codex will ask for review before those hooks run.

#### Scenario: CLI update verifies the installed package version

- **WHEN** the CLI update packs and installs a version
- **THEN** read the before and after versions from `<npm root -g>/@christang/keel/package.json`. For the default registry source report the registry's latest. A successful install with a different version reports failed with the file and version. An unreadable installed file reports why the install was unverified.

#### Scenario: Claude reports registry lag separately from failure

- **WHEN** Claude plugin update returns `E404 No match found for version X`
- **THEN** run `npm view @christang/keel version` under the host-query limit. If it returns a version older than X, report pending with X, the registry version and a retry after a few minutes. Pending does not fail the command. If the registry serves X or the query fails or is empty, report failed.

### Requirement: A skill's plugin copy carries every file of its source

Every `plugins/keel/skills/<skill>/` MUST match the file list and bytes of `src/skills/<skill>/`. Only the copy's SKILL.md may add `user-invocable`, `argument-hint`, and `disable-model-invocation` frontmatter. With those lines removed, the file must match the portable source. The `native-plugin-manifests` and `skill-portability-policy` checks MUST fail and identify each missing or mismatched file.

#### Scenario: A split-out file missing from the plugin copy is caught
- **WHEN** `src/skills/review-checklist/conditional-checks.md` exists and the plugin copy lacks it
- **THEN** `native-plugin-manifests` fails, naming `conditional-checks.md`

#### Scenario: Claude-only fields stay in the plugin copy
- **WHEN** the plugin copy of `review-checklist/SKILL.md` adds `user-invocable: false` (or a workflow skill adds `user-invocable: false` and `disable-model-invocation: true`) to the source's frontmatter, and the source carries none of those additive fields
- **THEN** both checks pass, and they fail when the source carries any of those fields or the copy differs by any other line

### Requirement: The slash menu offers what a person runs

The plugin MUST ship the discipline skills align-expectations, debug-failure, review-checklist, tdd-or-test-first and workflow skills context, start, done, feedback. Keep canonical SKILL.md files under `src/skills` and plugin copies under `plugins/keel/skills` without a keel- prefix. Omit handoff and Markdown-to-Word skills. Document all human Claude invocations and the four explicit AGY workflows in both command guides.

#### Scenario: The plugin ships the renamed skills and the new commands
- **WHEN** the packaged plugin's skills and commands are read
- **THEN** the skills are the four discipline skills (`align-expectations`, `debug-failure`, `review-checklist`, `tdd-or-test-first`) plus the four workflow skills (`context`, `start`, `done`, `feedback`) without a `keel-` prefix, with `user-invocable: false` on the three model-only discipline skills, both `user-invocable: false` and `disable-model-invocation: true` on the four workflow skills, an `argument-hint` on `align-expectations`, and no `handoff`; each workflow skill matches its sibling command's `keel` CLI flow without `$ARGUMENTS`; the commands are `context`, `start`, `done`, and `feedback`, each naming its `keel` command; and both `claude plugin validate` and `agy plugin validate` pass on the plugin directory

#### Scenario: The retired export says so
- **WHEN** `keel docx setup` or `keel docx convert a.md` runs
- **THEN** it prints that `keel docx` was retired and exits nonzero, and installs or converts nothing

#### Scenario: Claude exposes discipline and workflow entries on their intended surfaces

- **WHEN** the plugin manifests and skills load
- **THEN** align-expectations remains user-invocable with an argument-hint. Debug-failure, review-checklist and tdd-or-test-first carry Claude-only user-invocable: false. Workflow copies carry user-invocable: false and disable-model-invocation: true. The Claude menu offers four /keel:* workflow commands and /keel:align-expectations without duplicates and AGY users can explicitly run each /keel:<name> without colliding with built-ins.

#### Scenario: Workflow skills use the same CLI action as Claude commands

- **WHEN** the four workflow entries are invoked
- **THEN** match each skill and sibling plugin command to its exact CLI, respectively `keel context`, `keel gate task-start`, `keel gate task-complete`, and `keel feedback`. Skill text omits raw $ARGUMENTS. `keel docx` reports retirement and exits nonzero.
