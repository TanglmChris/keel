# keel-native-plugin-package Specification

## Purpose
Define how Keel ships as one native plugin for Codex and Claude: one canonical plugin source, the marketplaces that install and update it, how the plugin and its CLI stay compatible (on Claude, as the npm package that carries its own CLI), the SessionStart and write-guard hooks it packages for both hosts and the Claude-only chat hooks (notices, idle wake-up, and SessionEnd presence), and what project setup declares about keeping it current.

## Requirements

### Requirement: Keel has one canonical dual-runtime plugin source
Keel MUST package the skills plugin at `plugins/keel` with native Codex and Claude manifests, one canonical portable skill/reference tree, and a separate Codex hook plugin with its own manifest and release lifecycle. It MUST NOT generate per-target copies of the same skill or protocol authority.

#### Scenario: Codex manifest is native
- **WHEN** the plugin source is inspected or installed by the supported Codex baseline
- **THEN** `plugins/keel/.codex-plugin/plugin.json` has valid native metadata, name `keel`, the package version, and the canonical skills path
- **AND THEN** the skills plugin disables hook discovery and the separate `keel-hooks` plugin selects `hooks/codex.json` with complete executable command strings

#### Scenario: Claude manifest is native
- **WHEN** the plugin source is validated or installed by the supported Claude baseline
- **THEN** `plugins/keel/.claude-plugin/plugin.json` has valid native metadata, name `keel`, the package version, and the same canonical skills/hooks inventory

#### Scenario: Skill authority is singular
- **WHEN** the package, repository, or installed plugin inventory is inspected
- **THEN** every Keel skill and reference has one canonical source under `plugins/keel/skills`
- **AND THEN** no `src/skills` or per-target skills copy is current authority

### Requirement: Native marketplaces install and update Keel in isolation
Keel MUST provide valid repo marketplace catalogs for Codex and Claude. The Codex catalog MUST reference the `plugins/keel` source and a separately installable `keel-hooks` subtree, and the Claude catalog MUST reference the `@christang/keel` npm package at the release version. Keel MUST prove fresh install, update/cache refresh, discovery in a fresh session, disable/remove, and reinstall without mutating the developer's personal marketplace during tests.

#### Scenario: Codex marketplace installs Keel
- **WHEN** an isolated Codex home adds the repo marketplace and installs Keel
- **THEN** Codex lists the Keel skills plugin and independent hook plugin with their respective versions
- **AND THEN** a fresh task can discover its skills and hook source

#### Scenario: Claude marketplace installs Keel
- **WHEN** an isolated Claude configuration validates the marketplace and installs Keel from the package `npm pack` produces for the tree under test
- **THEN** Claude lists one Keel plugin with the expected version and component inventory
- **AND THEN** an updated plugin applies after `/reload-plugins` or at the next session start

#### Scenario: Development cachebuster is not committed
- **WHEN** a Codex local update smoke needs a cache refresh
- **THEN** a temporary plugin copy receives one `+codex.<cachebuster>` suffix and is reinstalled through its isolated marketplace
- **AND THEN** committed manifests and marketplace entries retain release semver

### Requirement: Plugin and CLI compatibility is explicit
On Claude, Keel's native plugin MUST run the CLI it ships with. On Codex, it MUST treat the separately installed `@christang/keel` CLI and the OpenSpec dependency as executable prerequisites. It MUST diagnose missing, older, newer-incompatible, and matching CLI/plugin versions without installing or upgrading them silently.

#### Scenario: Matching CLI is ready
- **WHEN** plugin base version, Keel CLI base version, OpenSpec minimum, and required capabilities are compatible
- **THEN** skills and hooks may invoke Keel Core commands

#### Scenario: The Claude plugin runs its own CLI
- **WHEN** the SessionStart hook runs from inside the Claude plugin's tree and `KEEL_CLI` is unset
- **THEN** it invokes the package's own `bin/keel.js` rather than the `keel` on PATH

#### Scenario: CLI is missing or incompatible
- **WHEN** the plugin cannot run a compatible `keel --version` and capability preflight
- **THEN** it reports the exact missing/incompatible prerequisite and explicit install or update command
- **AND THEN** hooks do not fabricate context, gates, or completion

#### Scenario: OpenSpec is resolved through Keel
- **WHEN** Keel initializes, validates, or diagnoses OpenSpec
- **THEN** it uses the package-local compatible OpenSpec command before any standalone fallback
- **AND THEN** doctor reports the selected path and version, reading the declared version from `npm-shrinkwrap.json` before `package-lock.json`

### Requirement: Shared SessionStart hook is safe and optional
The plugin MUST package one common command-based SessionStart hook that projects current Keel context when supported and trusted. The hook MUST remain correct to skip and MUST NOT write project/OpenSpec state, start a task/goal, or block unrelated work.

#### Scenario: Trusted hook projects context
- **WHEN** a supported Codex or Claude session starts with the plugin enabled, hook trusted/allowed, and compatible CLI available
- **THEN** the hook invokes shared Keel projection and injects concise current context using that runtime's supported output shape
- **AND THEN** the projection identifies itself as disposable

#### Scenario: Hook is unavailable
- **WHEN** the hook is disabled, untrusted, policy-blocked, unsupported, times out, or lacks a compatible CLI
- **THEN** the session remains usable through the minimal bootstrap and explicit `keel context`
- **AND THEN** no capability is reported as enforced

### Requirement: V4 migration removes only known packaged duplication
Keel MUST remove custom manifest, builder, generated dist, adapters, duplicate protocol/skill copies, and target-copy installer behavior only after native parity is proven. Migration MUST preserve user-modified legacy files and existing OpenCode files.

#### Scenario: Known generated file is retired
- **WHEN** a legacy path matches a known packaged Keel version and its native replacement passes
- **THEN** migration may remove the redundant path and record it in release evidence

#### Scenario: User-modified legacy file is preserved
- **WHEN** a legacy installed or generated path differs from every known packaged version
- **THEN** migration leaves it unchanged and reports its exact path and manual choice

#### Scenario: OpenCode is left outside v4
- **WHEN** migration encounters `.opencode` Keel files
- **THEN** it preserves them and reports compatibility-only status
- **AND THEN** no v4 OpenCode plugin, hook, marketplace, or acceptance path is generated

### Requirement: Continuity projection is compaction-aware
The plugin's session continuity projection MUST distinguish the runtime-reported start source and MUST reinject a recomputed, disposable continuity pointer after a compaction, using only OpenSpec and Git as input.

#### Scenario: Compact source reinjects the task pointer
- **WHEN** a session starts with a compact source while a selection is recomputable
- **THEN** the projection surfaces the recomputed selection, the selected task's recorded Contract fingerprint line when present, and the exact next command
- **AND THEN** the fingerprint is labeled as recorded, not verified, and no drift verdict is claimed

#### Scenario: Unknown source falls back safely
- **WHEN** the start source is absent, unrecognized, or a clear
- **THEN** the projection falls back to the generic startup view
- **AND THEN** the hook still never writes, never blocks, and exits zero

#### Scenario: Projection stays a pointer
- **WHEN** any continuity projection is emitted
- **THEN** it remains line-bounded and contains pointers and commands rather than task authority payloads
- **AND THEN** OpenSpec and Git remain the only durable recovery authority

### Requirement: Pre-compaction preservation is probed, not assumed
Keel MUST NOT claim or rely on a pre-compaction hook ability without behavioral probe evidence, and MUST declare post-compact reinjection as the fallback when the surface is absent or unverified.

#### Scenario: Probed ability is used honestly
- **WHEN** a behavioral probe proves the runtime's pre-compaction surface can carry a continuity instruction
- **THEN** the plugin may use it and the capability reports the observed level
- **AND THEN** the evidence backing the claim is recorded

#### Scenario: Unverified surface stays manual
- **WHEN** the pre-compaction contract is absent, disabled, or unverified
- **THEN** the shipped behavior is post-compact reinjection only
- **AND THEN** doctor reports the pre-compaction capability as manual with the reason

#### Scenario: Unsupported targets document the manual command
- **WHEN** the target has no verified compaction hook surface
- **THEN** guidance documents the manual `keel project --event compaction` reinjection command
- **AND THEN** no native compaction automation is claimed for that target

### Requirement: Installed markers and shipped documentation agree with the package surface
The managed-block marker version MUST have exactly one canonical source in the repository, install code MUST derive its marker from that source, and shipped documentation MUST describe the actual package layout and development flow.

#### Scenario: Marker version is single-sourced
- **WHEN** installation writes or refreshes a managed block
- **THEN** the marker version comes from the one canonical source
- **AND THEN** validation fails if the marker literal is restated elsewhere in the repository

#### Scenario: Detection stays version-agnostic
- **WHEN** installation, upgrade, or uninstall detects an existing managed block
- **THEN** any marker version is recognized
- **AND THEN** conservative upgrade and uninstall semantics are unchanged

#### Scenario: Documentation matches the surface
- **WHEN** shipped documentation describes the repository layout or development flow
- **THEN** it references only surfaces that exist in the package
- **AND THEN** validation fails on references to retired surfaces

### Requirement: Self-update defaults to the published registry package

`keel --update` MUST default its fetch source to the published `@christang/keel`
npm registry package — a registry-type spec — so self-update succeeds in
environments that disable git-type package fetches. An explicit `--source`
argument or the `KEEL_UPDATE_SOURCE` environment variable MAY still select a git
spec for installing an unreleased build, but the shipped default MUST NOT be a
git-type spec.

#### Scenario: Default update packs the registry package
- **WHEN** `keel --update` runs with no explicit `--source` or `KEEL_UPDATE_SOURCE`
- **THEN** the planned pack source is the published registry package `@christang/keel`
- **AND THEN** the default source is not a git-type spec and needs no git-type fetch

#### Scenario: Explicit git source is still honored for development
- **WHEN** a user passes `--source github:TanglmChris/keel` or sets `KEEL_UPDATE_SOURCE` to a git spec
- **THEN** update packs that explicit git spec instead of the registry default
- **AND THEN** the explicit override takes precedence over the registry default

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

### Requirement: Codex declares executable host-compatible hook commands

The Codex hook plugin manifest MUST explicitly select a Codex hook configuration whose command strings include the executable, script path and arguments. It MUST retain continuity and existing guard declarations for SessionStart and PreToolUse. It MUST NOT register FileChanged, watchPaths or asyncRewake; Claude's existing manifest and hook declarations MUST remain unchanged by this Codex-specific adaptation.

#### Scenario: Native Codex discovery preserves script arguments
- **WHEN** Codex discovers the installed plugin's hooks
- **THEN** its reported commands include the declared script paths and event arguments rather than only `node`

#### Scenario: No trust is silently granted
- **WHEN** the plugin is newly installed or a hook definition changes
- **THEN** its non-managed hooks remain subject to Codex's trust review and Keel documents the manual review step

#### Scenario: Product update preserves hook trust
- **WHEN** a product release changes version stamps or skills without changing the installed hook bundle
- **THEN** Codex still sees precisely one Keel context hook and one guard with the same independent identities and content hashes
- **AND** changing a hook implementation requires a new native review even when its declaration stays identical

### Requirement: One owner-run update covers every installed Keel component

`keel --update` MUST update the global CLI, then installed Claude and separately packaged Codex Keel skills plugins using their native commands. Report one line per component with versions, activation and any remaining owner step. An absent host or plugin reports absent and succeeds. Exit nonzero only if a step that ran failed. Dry-run prints each planned command and runs none. Hooks and projections MUST NOT invoke this behavior.

Bundled Codex installs MUST be preserved for manual migration. The following automatic Codex update scenarios apply to split installs.

#### Scenario: A bundled installation is preserved
- **WHEN** the installed Codex plugin still carries the original hooks, including during cache fallback
- **THEN** the updater reports manual migration and native review without replacing the plugin or approving hooks

#### Scenario: Both plugins are updated and each line says when it applies
- **WHEN** `claude` and `codex` both report Keel installed at an older version, from a Git marketplace, and `keel --update` runs
- **THEN** each host's documented update commands run once, in order, after the CLI update
- **AND THEN** the output carries one line per component naming the old and new version, that the Claude plugin applies to running sessions at their next hook call with skills and agents after `/reload-plugins`, and that the Codex skills refresh without replacing the independent hooks

#### Scenario: An absent host is not a failure
- **WHEN** `codex` does not resolve, or reports no Keel plugin
- **THEN** the Codex line reads `absent`, no Codex command runs, and the exit status reflects only the steps that ran

#### Scenario: A local Codex marketplace is reported, not re-pointed
- **WHEN** Codex reports the Keel marketplace with a non-Git source
- **THEN** the Codex line reads `manual`, names the source path and `codex plugin marketplace add TanglmChris/keel --ref main --sparse .agents/plugins --sparse plugins/keel`, and no marketplace command runs

#### Scenario: Changed Codex hook definitions are named
- **WHEN** a new independently versioned hook bundle is available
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
- **WHEN** `codex plugin list --json` does not return within the query limit, Codex's `config.toml` declares `[marketplaces.keel-marketplace]` with `source_type = "git"`, and its plugin cache holds a skills-only Keel 5.0.0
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

### Requirement: Both READMEs state the CLI and carry the same sections
`README.md` MUST name every subcommand and flag that `keel --help` lists, every standing-authorization name the code accepts, and every exit code the CLI returns, and MUST NOT restate a limit the protocol removed. `README.zh-CN.md` MUST meet the same command and name checks and carry the same number of `##` and `###` sections as `README.md`.

#### Scenario: The English README states the CLI
- **WHEN** `keel --help` lists a subcommand or flag, or `src/core/config.js` accepts a standing-authorization name
- **THEN** `README.md` names it
- **AND THEN** the README's count of authorization names equals the code's, and it describes exit codes 0 through 4

#### Scenario: The Chinese README matches the English one
- **WHEN** the validator reads `README.zh-CN.md`
- **THEN** it names every subcommand, flag, and authorization name the English README must name
- **AND THEN** its `##` and `###` section counts equal those of `README.md`

### Requirement: The configuration file and the Chinese docs follow their sources
`keel/config.yaml` MUST document each declaration in `CONFIG_DECLARATIONS` exactly once, in that order. Each `docs/*.zh-CN.md` MUST carry the same number of headings and code fences as its English page and name every `keel` command that page names.

#### Scenario: The configuration file documents its declarations in order
- **WHEN** the validator reads the `# <name> (optional):` comment blocks of `keel/config.yaml`
- **THEN** each declaration of `CONFIG_DECLARATIONS` has exactly one, in that order

#### Scenario: A Chinese doc matches its English page
- **WHEN** `docs/<page>.zh-CN.md` exists
- **THEN** its heading and code-fence counts equal those of `docs/<page>.md`
- **AND THEN** it names every `keel` command `docs/<page>.md` names

### Requirement: A release completes only once the registry serves its version

The publish job MUST, after `npm publish` and before it tags and creates a release, wait until `npm view @christang/keel@<version> version` on registry.npmjs.org prints that version, polling at a fixed interval up to a time limit. A poll that exits nonzero MUST count as not yet served. When the limit passes first, the job MUST fail before the tag and the release are created, naming the version and the limit. The wait MUST be skipped exactly when the publish is skipped.

#### Scenario: The wait ends when the registry serves the version
- **WHEN** `scripts/await_registry.js @christang/keel 5.2.0` runs against an npm whose `npm view @christang/keel@5.2.0 version` fails twice with E404 and then prints 5.2.0
- **THEN** it polls three times and exits 0

#### Scenario: A version the registry never serves fails the wait
- **WHEN** the same npm never prints the version within the time limit
- **THEN** `scripts/await_registry.js` exits nonzero, naming the version and the limit

#### Scenario: The release waits for the registry
- **WHEN** `.github/workflows/publish.yml` is read
- **THEN** a step running `scripts/await_registry.js` for the planned version sits after the `Publish` step and before `Tag and release the landed version`, under the same skip condition as `Publish`

### Requirement: An update names the sessions on an older plugin and adopts the idle ones on request
`keel --update` MUST name the Claude Code background sessions started before the installed Keel plugin's `lastUpdated`. With `--adopt` it MUST restart each idle one with `claude stop`, waiting for its process to exit, then `claude --bg --resume <session id>` with no prompt and no other flag. It MUST leave a busy or waiting session, one whose worktree has `keel/guard.json`, and its own session, and name them.

#### Scenario: Adopting restarts only the idle sessions on the older plugin
- **WHEN** after the Claude plugin update, `claude agents --json` lists an idle, a busy, and a guarded session started before `lastUpdated`, an idle one started after it, and the session running the command, and `keel --update --adopt` runs
- **THEN** only the idle older session is stopped and, once its process has exited, resumed with `--bg --resume <its id>` and nothing else
- **AND THEN** the line names it as adopted and the busy and guarded sessions as left, and the command exits 0

#### Scenario: Without adopting, the older sessions are only named
- **WHEN** the same sessions are listed and `keel --update` runs without `--adopt`
- **THEN** no session is stopped or resumed
- **AND THEN** one line names the sessions started before the update and that `keel --update --adopt` restarts the idle ones

### Requirement: A skill's plugin copy carries every file of its source

Every `plugins/keel/skills/<skill>/` MUST match the file list and bytes of `src/skills/<skill>/`. Only the copy's SKILL.md may add `user-invocable`, `argument-hint`, and `disable-model-invocation` frontmatter. With those lines removed, the file must match the portable source. The `native-plugin-manifests` and `skill-portability-policy` checks MUST fail and identify each missing or mismatched file.

#### Scenario: A split-out file missing from the plugin copy is caught
- **WHEN** `src/skills/review-checklist/conditional-checks.md` exists and the plugin copy lacks it
- **THEN** `native-plugin-manifests` fails, naming `conditional-checks.md`

#### Scenario: Claude-only fields stay in the plugin copy
- **WHEN** the plugin copy of `review-checklist/SKILL.md` adds `user-invocable: false` (or a workflow skill adds `user-invocable: false` and `disable-model-invocation: true`) to the source's frontmatter, and the source carries none of those additive fields
- **THEN** both checks pass, and they fail when the source carries any of those fields or the copy differs by any other line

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

### Requirement: Keel's repository resident protocol fits within AGY's per-file rule cap
Keel's own repository `AGENTS.md` MUST stay at or below `24,000` bytes so AGY loads the entire resident protocol and project conventions without line-boundary truncation, while preserving every normative rule and validation-enforced invariant.

#### Scenario: Repository AGENTS.md does not exceed 24,000 bytes
- **WHEN** validation inspects `AGENTS.md` in Keel's repository
- **THEN** its UTF-8 byte length is at most `24,000` bytes
- **AND THEN** all existing resident protocol checks pass

### Requirement: Live Codex skill access
Keel SHALL expose current portable skills to the existing Codex session through a new CLI call between completed operations. Reading SHALL leave the host thread, role, hook approval and task state intact.

#### Scenario: Use updated instructions on the same thread
- **WHEN** an operator upgrades the CLI and skills between turns of a migrated installation
- **THEN** `keel codex skill` lists the current release and `keel codex skill <name>` reads that release's instructions without using old plugin paths
- **AND** an unavailable name fails explicitly without executing anything or falling back to stale instructions

### Requirement: Refresh stale loaded hook inventory
Keel SHALL check the invoking Codex thread after a successful skills update and on explicit refresh, preserving native trust decisions.

#### Scenario: Existing thread lacks installed hooks
- **WHEN** the current thread differs from a complete independent Keel hook inventory for its working directory
- **THEN** Keel requests at most one native shared configuration reload with no edits and checks the thread again
- **AND** a matching thread, dry run or unavailable host causes no reload and any missing approval remains manual
