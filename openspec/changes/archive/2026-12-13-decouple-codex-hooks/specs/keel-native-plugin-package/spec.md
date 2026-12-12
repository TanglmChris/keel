## MODIFIED Requirements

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
