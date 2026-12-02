## Purpose

Define Keel diagnostics for target-specific OpenSpec command, skill, completion-gate, and overlay health surfaces.
## Requirements
### Requirement: Keel doctor reports the target surface
`keel --doctor --target <target>` MUST report Keel CLI/OpenSpec readiness, native plugin discovery and version, minimal bootstrap, canonical skill/reference inventory, applicable OpenSpec-generated action/command overlays, hook configuration/trust/activation/behavior, and continuity/gate capability levels. It MUST not require copied Keel skill/hook/adapter trees as v4 health evidence.

#### Scenario: Claude native surface is reported
- **WHEN** doctor runs for Claude in a v4 repository
- **THEN** it reports Claude plugin marketplace/install/version, canonical component inventory, SessionStart hook policy and behavior, AGENTS import/bootstrap, and OpenSpec surfaces
- **AND THEN** each behavior remains enforced, advisory, or manual from observed evidence

#### Scenario: Codex native surface is reported
- **WHEN** doctor runs for Codex with an isolated or real CODEX_HOME
- **THEN** it reports Codex plugin marketplace/install/version, canonical component inventory, hook trust/activation/behavior, bootstrap, and resolved OpenSpec command prompts
- **AND THEN** unverified hook trust or behavior remains manual

#### Scenario: CLI or plugin version mismatch is reported
- **WHEN** the native plugin and Keel CLI base versions or capabilities are incompatible
- **THEN** doctor reports both observed versions and the exact remediation
- **AND THEN** it does not report native projection as ready

#### Scenario: Alignment reference inventory is reported
- **WHEN** doctor inspects an installed Keel plugin
- **THEN** it reports the canonical alignment skill and required web, hardware, and hardware-DSL references as one inventory
- **AND THEN** it does not report v3 profile-install state as current v4 health

#### Scenario: OpenCode compatibility is reported without v4 probing
- **WHEN** doctor receives target opencode in v4
- **THEN** it reports that existing manual artifacts are compatibility-only and outside v4 native support
- **AND THEN** it does not create or claim a plugin, hook, goal, or enforced capability

### Requirement: Target adapters report behavior capabilities

Keel diagnostics MUST report behavior-oriented capabilities for continuity startup or reinjection, the `task-start`, `task-complete`, and `change-close` gates, and worktree continuity as `enforced`, `advisory`, or `manual`.

#### Scenario: Verified blocking automation is enforced
- **WHEN** Keel can confirm that a target surface is installed, enabled, trusted, and reliably blocks a Core non-pass result
- **THEN** doctor reports that behavior capability as `enforced`
- **AND THEN** the report identifies the target-native surface providing it

#### Scenario: Non-blocking automation is advisory
- **WHEN** a target surface can inject or display a Core result but reliable blocking is not established
- **THEN** doctor reports the capability as `advisory`

#### Scenario: Unverified automation is manual
- **WHEN** support, installation, enablement, trust, or blocking behavior cannot be confirmed
- **THEN** doctor reports the capability as `manual`
- **AND THEN** the report identifies the explicit Keel command required

#### Scenario: Probe does not mutate runtime configuration
- **WHEN** doctor probes target capability state
- **THEN** it does not install, enable, trust, upgrade, or rewrite target runtime configuration

### Requirement: Target adapters consume shared Keel Core

Every target-native hook, command, or plugin that projects continuity or gates MUST call the shared Keel Core contract and MUST NOT implement target-local OpenSpec completion policy.

#### Scenario: Adapter mapping may vary by runtime
- **WHEN** two targets use different lifecycle events for continuity reinjection
- **THEN** both expose the same Keel behavior capability and Core result schema
- **AND THEN** the native event names remain adapter details

#### Scenario: Unsupported behavior falls back explicitly
- **WHEN** a target version lacks an equivalent event
- **THEN** the adapter leaves the capability `manual`
- **AND THEN** required execution remains available through the explicit Core command

### Requirement: Codex prompt diagnostics respect CODEX_HOME

Keel MUST resolve Codex command prompts from `CODEX_HOME` when the environment variable is set, and from the user's `.codex` home only when it is unset.

#### Scenario: Isolated Codex prompt home is used

- **WHEN** tests run `keel --init --target codex` and `keel --doctor --target codex` with `CODEX_HOME` pointing to a temporary directory
- **THEN** Codex prompt checks use that temporary directory
- **AND THEN** the test does not read or write the user's real `.codex/prompts` directory

#### Scenario: Missing Codex prompts are visible

- **WHEN** `keel --doctor --target codex` runs with no `opsx-*.md` prompts in the resolved Codex prompt directory
- **THEN** the report marks the Codex command entries as missing
- **AND THEN** the report tells the user to run `keel --init --target codex` or `openspec update --force` to refresh the OpenSpec command surface

### Requirement: Documentation states target-specific limitations

Keel documentation and installed agent protocol text MUST describe effective target capability levels and explicit fallback without making permanent target-name claims that become false as native runtimes evolve.

#### Scenario: Runtime limitation is documented as a capability
- **WHEN** a target cannot prove automatic continuity or gate enforcement
- **THEN** resident protocol text or doctor output identifies the affected behavior as `advisory` or `manual`
- **AND THEN** it identifies the explicit Keel Core command that preserves the workflow

#### Scenario: Runtime upgrade does not require protocol fiction
- **WHEN** a target adds a new lifecycle event in a later version
- **THEN** Keel may update that adapter's probe and event mapping
- **AND THEN** the portable protocol and Core gate semantics remain unchanged

### Requirement: Unsupported hooks are not invented

Keel MUST NOT report a continuity or gate capability as automated or enforced without an installed target-native surface and evidence appropriate to the claimed level.

#### Scenario: Missing adapter state is explicit
- **WHEN** Keel initializes, installs, checks, or diagnoses a target without a usable adapter surface
- **THEN** no unrelated target's hook files are created
- **AND THEN** the behavior capability is `manual` rather than a fabricated installed or enforced state

#### Scenario: Disabled or untrusted hook downgrades
- **WHEN** a hook exists but is disabled, untrusted, or its activation cannot be verified
- **THEN** Keel does not report `enforced`
- **AND THEN** doctor explains the conservative downgrade

### Requirement: Missing Keel overlays are visible

Keel doctor MUST distinguish missing apply/archive/sync overlay markers from unsupported hook gates and missing OpenSpec command files.

#### Scenario: Missing overlay marker is reported

- **WHEN** an apply/archive/sync OpenSpec file exists without the Keel overlay marker
- **AND WHEN** `keel --doctor --target <target>` runs
- **THEN** the report marks the Keel apply/archive/sync overlay as missing
- **AND THEN** the report tells the user to run `keel --init --target <target>` or `keel --install --target <target>` to refresh the overlay

### Requirement: Native plugin diagnostics are behavior-probed
Keel MUST distinguish manifest presence, marketplace discovery, installation, enablement, hook configuration, trust/policy, activation, and observed projection behavior instead of collapsing them into one installed flag. Checks that can only be satisfied inside Keel's own source repository MUST be scoped to that repository and MUST NOT be presented to a consuming project as a failure it can act on.

#### Scenario: Manifest exists but plugin is not installed
- **WHEN** the source manifest is valid but the runtime has not installed the plugin
- **THEN** doctor reports source-valid and runtime-missing separately

#### Scenario: Plugin installed but hook untrusted
- **WHEN** the runtime lists the plugin but skips its untrusted or policy-blocked hook
- **THEN** doctor reports skills available and SessionStart projection manual
- **AND THEN** it identifies the trust/policy boundary without changing it

#### Scenario: Behavior smoke succeeds
- **WHEN** an isolated supported runtime starts a fresh session and receives the expected disposable context projection
- **THEN** release evidence may report that exact version/surface as behavior-verified
- **AND THEN** later doctor runs still downgrade when current trust/activation cannot be observed

#### Scenario: Development-only source check is scoped to Keel's own repository
- **WHEN** doctor runs in a project that consumes Keel rather than in Keel's own source repository
- **THEN** it does not report the plugin source manifest check, whose path `keel --init` never creates
- **AND THEN** no remediation line directs the author to install a plugin that is already installed

### Requirement: Doctor reports keel-* skills as a plugin surface

`keel --doctor` MUST report the `keel-*` behavioral skills as a plugin-delivered
inventory and MUST NOT imply the CLI installs them. When the Keel plugin (and
therefore the skills) is absent, doctor MUST report the gap with explicit
remediation to install the plugin.

#### Scenario: keel-* inventory is attributed to the plugin

- **WHEN** `keel --doctor` reports the skill surface
- **THEN** it presents the `keel-*` behavioral skills as delivered by the Keel plugin
- **AND THEN** it does not report them as CLI-installed target files

#### Scenario: Missing plugin is actionable

- **WHEN** the Keel plugin is not installed
- **THEN** doctor reports the `keel-*` skills as missing with remediation to install the plugin
- **AND THEN** it does not silently claim the skills are present

### Requirement: Doctor distinguishes keel-resolvable openspec from PATH-reachable

`keel --doctor` MUST distinguish an openspec that Keel can resolve internally from
one reachable as a bare `openspec` command on PATH. When the resolved openspec is
not PATH-reachable, doctor MUST report a warning rather than `ok` and MUST name the
working invocation.

#### Scenario: Internal-only openspec warns

- **WHEN** Keel resolves its internal openspec shim but bare `openspec` is not on PATH
- **THEN** doctor reports the openspec line as a warning, not `ok`
- **AND THEN** it names the working invocation, such as `keel openspec`

#### Scenario: PATH-reachable openspec is ok

- **WHEN** bare `openspec` is reachable on PATH
- **THEN** doctor reports the openspec line as `ok`

### Requirement: Doctor reports protocol version drift

`keel --doctor` MUST report the protocol version declared by the repository's
`keel:start` marker beside the version of the Keel CLI that is running, on every
run, whether or not they agree. When they disagree it MUST report a warning rather
than `ok`, MUST name which of the two is behind, and MUST name the remedy for that
direction. When the marker is absent, or carries no readable `version=`, doctor MUST
report that the two are not comparable and name the missing term, rather than
reporting agreement.

The comparison MUST read the declared version from the working tree and the running
version from the running CLI, so that it holds where no Keel plugin is installed,
enabled, trusted, or active.

Protocol version drift MUST NOT change doctor's exit code.

#### Scenario: The install is ahead of the repository

- **WHEN** doctor runs in a repository whose `keel:start` marker declares a version older than the running CLI
- **THEN** doctor reports the line as a warning naming both versions
- **AND THEN** it names the repository as the term that is behind, and `keel --init` as the remedy
- **AND THEN** doctor's exit code is what it would have been without the drift

#### Scenario: The repository is ahead of the install

- **WHEN** doctor runs in a repository whose `keel:start` marker declares a version newer than the running CLI
- **THEN** doctor reports the line as a warning naming both versions
- **AND THEN** it names the install as the term that is behind, and updating the Keel package as the remedy

#### Scenario: The two agree

- **WHEN** the marker version and the running CLI version are equal
- **THEN** doctor reports the line as `ok` and prints both versions

#### Scenario: Nothing is declared

- **WHEN** the repository has no `keel:start` marker, or its marker carries no readable `version=`
- **THEN** doctor reports the line as not comparable and names the missing term
- **AND THEN** it does not report the versions as agreeing

### Requirement: Keel install does not damage its own source repository
Keel's install and init paths MUST NOT overwrite repository content that only exists in Keel's own source repository with the consumer-facing bootstrap asset. When the target is Keel's own repository, the bootstrap write MUST be skipped and reported as skipped.

#### Scenario: Install skips the bootstrap write in Keel's own repository
- **WHEN** `keel --install` or `keel --init` runs in Keel's own source repository
- **THEN** the managed `AGENTS.md` block is left byte-identical
- **AND THEN** the command reports the skip explicitly rather than silently omitting the step

#### Scenario: Install still writes the bootstrap in a consuming project
- **WHEN** the same command runs in a project that consumes Keel
- **THEN** the managed `AGENTS.md` block is written from the bootstrap asset as before

### Requirement: Doctor reports the CLI resolution hazard in Keel's own repository

An author changing Keel's own gate, contract, or capability code runs gate commands against a CLI that may not be the code under change: a bare `keel` resolves to the installed package, not to the working tree. The failure mode is a silently stale result rather than an error, so `keel --doctor` MUST report the hazard and the working invocation when — and only when — it runs in Keel's own source repository.

#### Scenario: Source repository is told to use its own CLI
- **WHEN** `keel --doctor` runs in Keel's own source repository
- **THEN** it reports that gate commands verify the installed CLI unless invoked through the repository's own entry point, and names that invocation including the explicit repository argument it requires
- **AND THEN** the line is advisory, and reports no failure

#### Scenario: A consuming project is not shown the hazard
- **WHEN** the same command runs in a project that consumes Keel
- **THEN** the line is absent, because the installed CLI is the code under test there and the hazard does not exist

### Requirement: A dry run accounts for every write its real run would make

A dry run exists so a reader can decide whether to proceed. It is therefore held
to both directions of accuracy: it MUST name every write the corresponding real
run would perform, and it MUST NOT name a write that would not happen. A dry run
that under-reports offers a promise it does not keep, and one that over-reports
trains the reader to ignore it — both leave the reader worse off than no dry run,
because both are relied upon.

Where a real run performs a step outside the plan the dry run enumerates, that
step MUST be represented in the dry run too. Where a dry run classifies work as
pending, it MUST determine that from the same computation the real run uses,
rather than from a separate listing that can drift from it.

#### Scenario: The plan covers steps the enumerated plan does not

- **WHEN** a real run performs a write through a step outside its enumerated action plan
- **THEN** the dry run reports that step's writes alongside the enumerated ones
- **AND THEN** a reader of the dry run is not surprised by a file the real run changes

#### Scenario: A dry run does not claim writes that will not happen

- **WHEN** a dry run inspects a set of surfaces of which only some need changing
- **THEN** it names only the ones that would change, and summarises the rest as current
- **AND THEN** its counts match what the real run reports afterwards

#### Scenario: Both paths share one definition of pending work

- **WHEN** the dry run and the real run classify the same surface
- **THEN** they agree, because the classification is computed the same way in both
- **AND THEN** a change to what counts as current cannot move one without the other

### Requirement: The interpreter and the OpenSpec binary that run are checked against what is required

Keel's Python runner MUST verify the version an interpreter reports against the minimum the suite requires, rather than accepting any interpreter whose `--version` exits successfully. When no candidate meets the minimum, it MUST name each interpreter it tried and the version that interpreter reported, so the reader's next action is installing one rather than debugging the failures a too-old interpreter produces.

`keel doctor` MUST report the resolved `openspec` command, the version it reports, and the OpenSpec version declared by **the repository it names on its first line**, and MUST state when they disagree. It MUST read that declaration from the diagnosed repository and MUST NOT substitute Keel's own install location when the diagnosed repository declares none, because a diagnostic that answers about a different repository than the one it names is indistinguishable from one that agrees. Keel MUST NOT install, select, or refuse an OpenSpec version: reporting is the scope, as it is for the plugin and CLI versions. Which binary Keel resolves and runs is therefore unchanged by this requirement.

The reported declaration and the answering binary MUST be attributed to their sources, so a reader who sees two versions can tell which came from their repository and which from the program that answered. A repository declaring no OpenSpec version MUST be reported as declaring none, distinctly from a declaration that could not be read, and MUST NOT be reported as a disagreement.

Validation MUST assert the OpenSpec version it is exercising, because a suite that silently changes which program it runs reports facts about a different program. Coverage of this reporting MUST exercise a repository other than Keel's own source checkout, because that checkout is the one repository where Keel's install location and the diagnosed repository coincide, and it therefore cannot distinguish a diagnostic rooted at either.

#### Scenario: A too-old interpreter is named as the failure
- **WHEN** the only discoverable Python is older than the minimum the suite requires
- **THEN** the runner refuses with a message naming each interpreter tried and its reported version
- **AND THEN** it does not hand the suite an interpreter that will fail in unrelated places

#### Scenario: The OpenSpec binary in use is reported
- **WHEN** `keel doctor` runs
- **THEN** it reports the resolved `openspec` command, its version, and the declared range
- **AND THEN** a resolved version outside the declared range is stated rather than absorbed

#### Scenario: Validation states the OpenSpec version it tested against
- **WHEN** the suite runs against an `openspec` outside the range the repository declares
- **THEN** it fails naming both versions
- **AND THEN** the failure is one accurate message rather than a validation error about the artifact under test

#### Scenario: The declared version is read from the diagnosed repository
- **WHEN** `keel doctor` runs against a repository whose declared OpenSpec version differs from the one declared where Keel itself is installed
- **THEN** the openspec line reports the version declared by the diagnosed repository
- **AND THEN** it does not report the version declared where Keel is installed
- **AND THEN** the reported declaration is attributed to the repository rather than left for the reader to assign

#### Scenario: A repository declaring no OpenSpec version is reported as declaring none
- **WHEN** `keel doctor` runs against a repository that declares no OpenSpec version
- **THEN** the openspec line states that the repository declares none
- **AND THEN** it reports no disagreement and no warning arising from the absence
- **AND THEN** it does not report the absence as a failure to read

#### Scenario: The reporting is exercised from outside Keel's own checkout
- **WHEN** the suite covers which OpenSpec version `keel doctor` reports as declared
- **THEN** at least one check drives the diagnosis against a repository that is not Keel's source checkout and that carries its own declaration
- **AND THEN** a diagnostic rooted at Keel's install location fails that check rather than passing it

### Requirement: The interpreter diagnostic agrees with the runner that uses it

`keel --doctor` MUST report the interpreter it resolved together with the version that interpreter reported, and MUST NOT report an interpreter as usable when the validation runner would refuse it. Both surfaces MUST read the minimum version from one definition, so a change to the minimum cannot move one and leave the other behind.

Keel MUST NOT install or select an interpreter. The diagnostic reports what it found and what the requirement is.

#### Scenario: An interpreter below the minimum is reported as a problem
- **WHEN** the resolved interpreter reports a version below the runner's minimum
- **THEN** `keel --doctor` reports it as a problem rather than ok, naming the version found and the minimum required
- **AND THEN** the runner refusing the same interpreter and the doctor reporting it disagree in no case

#### Scenario: The reported line carries the version
- **WHEN** `keel --doctor` reports the interpreter check
- **THEN** the line names the resolved command and the version it reported
- **AND THEN** an interpreter that cannot be run at all is reported as missing rather than as a version problem

### Requirement: The interpreter search covers versioned names

Keel MUST look for versioned interpreter names before reporting that no usable interpreter exists, so a refusal is issued only when none is installed. The unversioned names MUST be tried first, so a machine where the default interpreter already satisfies the minimum is unaffected. An interpreter named by `KEEL_PYTHON` MUST be used without a search, because an explicit choice is not overridden by discovery.

The versioned names MUST be derived from the declared minimum rather than listed separately, so raising the minimum cannot leave a name behind that no longer qualifies.

#### Scenario: A versioned interpreter is found when the default is too old
- **WHEN** the default `python3` reports a version below the minimum and a versioned interpreter at or above it is on PATH
- **THEN** the runner uses the versioned interpreter and does not refuse
- **AND THEN** the refusal appears only when no candidate reaches the minimum, and names each candidate with the version it reported

#### Scenario: An explicit interpreter is not searched around
- **WHEN** `KEEL_PYTHON` names an interpreter
- **THEN** Keel uses it and tries no other candidate

### Requirement: The overlay diagnostic reports every managed action

`keel --doctor` MUST report the OpenSpec surface overlay across every action Keel manages, derived from the same list the projection uses rather than from a hardcoded pair. A diagnostic naming a fixed subset becomes wrong the moment the managed set changes, and it becomes wrong silently.

#### Scenario: A newly managed action cannot be left out of the diagnostic
- **WHEN** Keel manages the overlay for an action
- **THEN** `keel --doctor` reports that action's overlay state
- **AND THEN** the reported label is derived from the managed action list, so it names sync alongside apply and archive

### Requirement: The OpenSpec dependency resolves from any install layout

Keel MUST locate its OpenSpec dependency by searching each ancestor of its own
package root for a `node_modules/.bin` entry, nearest first, before falling back
to a bare `openspec` on PATH.

`keel --doctor` MUST distinguish a dependency that is not installed from one that
is installed and unreachable, and MUST NOT advise reinstalling when the
dependency is present.

#### Scenario: A hoisted dependency resolves

- **WHEN** Keel is installed as a dependency and npm placed the OpenSpec bin in the consumer project's `node_modules/.bin`
- **THEN** `keel openspec` runs it
- **AND THEN** `keel --doctor` does not report the dependency as missing

#### Scenario: The nearest dependency wins

- **WHEN** an OpenSpec bin exists both beside Keel and in an ancestor directory
- **THEN** Keel resolves the nearer one

#### Scenario: An absent dependency is named as absent

- **WHEN** no OpenSpec bin exists in any ancestor and none is on PATH
- **THEN** `keel --doctor` reports the dependency as missing and advises reinstalling

### Requirement: Doctor reports the OpenSpec that wrote the surfaces

`keel --doctor` MUST report, when any OpenSpec skill surface carries a `generatedBy` stamp, the highest such version beside the OpenSpec Keel runs. It MUST warn when the surfaces are newer. The warning MUST state that `keel --init` leaves them unrewritten, and MUST name `keel --install` as the refresh that does not touch them.

#### Scenario: Newer surfaces are named with their remedy
- **WHEN** the surfaces were written by a newer OpenSpec than Keel runs
- **THEN** doctor prints an `OpenSpec surfaces` warning naming both versions, `keel --init`'s refusal, and `keel --install`

### Requirement: Doctor reports an auto-update declaration only one checkout carries

When `.claude/settings.json` declares Keel plugin auto-update and the repository is a Git work tree that does not track that file, `keel --doctor` MUST report the declaration as a warning, and MUST name `git add .claude/settings.json`.

#### Scenario: An untracked declaration is named
- **WHEN** `.claude/settings.json` declares `autoUpdate: true` and is untracked
- **THEN** the `plugin auto-update` line is a warning naming `git add .claude/settings.json`
- **AND THEN** once the file is tracked, the line is `ok`

### Requirement: Doctor's protocol remedy does not rewrite OpenSpec surfaces

When the repository's managed protocol is behind the running Keel, `keel --doctor` MUST name `keel --install --target <t>` as the refresh. It MUST NOT name `keel --init`, which also rewrites OpenSpec's surfaces.

#### Scenario: A repository behind its install is sent to install
- **WHEN** the repository declares an older protocol than the running Keel
- **THEN** doctor's `protocol` warning names `keel --install --target <t>` and does not name `keel --init`

### Requirement: Doctor expects no OpenSpec command files on Claude and OpenCode

For the Claude and OpenCode targets, `keel --doctor` MUST report the OpenSpec commands line `ok` when no OpenSpec command file exists, saying that Keel generates the workflows as skills only, and MUST report it `duplicate` when command files remain, naming their count, their location, and `keel --init --target <target>` as the remedy. The Keel overlay line MUST count the managed skills plus the command files that exist, and MUST NOT count an absent command file as a missing overlay.

#### Scenario: A skills-only repository reads healthy

- **WHEN** `keel --init --target claude` has run and `keel --doctor --target claude` runs
- **THEN** the OpenSpec commands line reads `ok` and says the workflows are skills only
- **AND THEN** the Keel overlay line reads `ok` with `4/4`

#### Scenario: Leftover command files read as duplicates

- **WHEN** `.claude/commands/opsx/apply.md` exists beside the skills and `keel --doctor --target claude` runs
- **THEN** the OpenSpec commands line reads `duplicate`, names 1 command file under `.claude/commands/opsx`, and names `keel --init --target claude`

### Requirement: DSH is a target that shares Codex's repository surface

`--target dsh` MUST be accepted by `--init`, `--install`, `--check`, `--doctor`, `--clear`, `--uninstall`, `keel capabilities` and `keel project`. It MUST write, check and remove exactly the repository files `--target codex` does, and MUST NOT create a DSH-only copy of the skills or protocol. `keel capabilities --target dsh` and `keel project --target dsh` MUST report target `dsh`, all six behaviors as `manual`, and evidence naming what was probed: DSH's factory profiles carry no session-start, resume or compaction hook and the `AGENTS.md` bootstrap is the entry.

#### Scenario: Init for DSH writes the Codex surface and doctor reports DSH
- **WHEN** `keel --init --target dsh` runs in an empty repository and `keel --doctor --target dsh` follows
- **THEN** the repository holds the `AGENTS.md` bootstrap and the OpenSpec skills under `.agents/skills`, and nothing under `.dsh/` or `.claude/`
- **AND THEN** doctor reports `bootstrap: ok`, the capabilities heading `Target capabilities (dsh):` with every behavior `manual`, and the DSH lines `DSH hooks: manual` and `DSH surface: ok`

#### Scenario: Capabilities for DSH are manual and say what was probed
- **WHEN** `keel capabilities --target dsh --json` runs
- **THEN** the target is `dsh`, the six capabilities are all `manual`, and the evidence states that DSH has no session-start, resume or compaction hook and that the `AGENTS.md` bootstrap is the entry

#### Scenario: Project for DSH has the structure of the other targets
- **WHEN** `keel project --target dsh --event startup --json` runs where `keel project --target codex --event startup --json` returns a result
- **THEN** both results carry the same keys and DSH's target field reads `dsh`

#### Scenario: A missing DSH binary is reported and does not fail doctor
- **WHEN** `keel --doctor --target dsh` runs with no `dsh` on PATH
- **THEN** it reports `DSH CLI: not found` and exits 0
- **AND WHEN** a `dsh` that prints a version is on PATH, doctor reports `DSH CLI: ok` with that version

#### Scenario: Uninstall for DSH says the surface is shared
- **WHEN** `keel --uninstall --target dsh --dry-run` runs in a repository initialized for DSH
- **THEN** it says the files are shared with Codex and lists the same removals `--target codex` lists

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

### Requirement: AGY capabilities report managed roles conservatively
`keel capabilities --target agy --json` and `keel --doctor --target agy` MUST report `host.managedRoles` at `level: "manual"`, naming the `keel agy list|status|start|deliver|handover|drain --repo <path> --json` command surface and stating that source tests and dated real-host probes do not establish this installation's runtime connectivity or trust.

#### Scenario: Capabilities probe reports AGY managedRoles as manual
- **WHEN** `keel capabilities --target agy --json` runs
- **THEN** the JSON output includes `host.managedRoles.level === "manual"` and references `keel agy` without promoting hook or managed-role capabilities above `manual`/`advisory`
