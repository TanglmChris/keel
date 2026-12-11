## MODIFIED Requirements

### Requirement: Doctor reports protocol version drift

Doctor MUST report the working tree's keel:start protocol version alongside the running CLI every time, without relying on active plugin hooks. Disagreement warns and names the older side and its remedy. An absent or unreadable version reports the missing term and that comparison is unavailable. Drift MUST NOT change doctor's exit status.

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

### Requirement: A dry run accounts for every write its real run would make

A dry run MUST report exactly the writes of its corresponding real run, including writes outside the primary plan. Determine pending work using the same computation as the real run.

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

The Python runner MUST check each reported version against the suite minimum and name all tried interpreters and versions if none qualifies. Doctor MUST report the resolved OpenSpec command and version beside the version declared by the diagnosed repository named on its first line. Attribute both sources. Doctor reports versions and MUST NOT install, select or refuse them.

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

#### Scenario: OpenSpec doctor distinguishes drift and unknown declarations

- **WHEN** the diagnosed repository differs from Keel's install location
- **THEN** read only the diagnosed repository's declaration. Report disagreement if both known versions differ. Distinguish an absent declaration from an unreadable one and omit disagreement when no version was declared. Validate from a separate repository and assert the actual OpenSpec version exercised.

### Requirement: The interpreter search covers versioned names

Keel MUST use the interpreter explicitly named by KEEL_PYTHON without searching. Otherwise try unversioned names first, then versioned names derived from the declared minimum before reporting no usable interpreter.

#### Scenario: A versioned interpreter is found when the default is too old
- **WHEN** the default `python3` reports a version below the minimum and a versioned interpreter at or above it is on PATH
- **THEN** the runner uses the versioned interpreter and does not refuse
- **AND THEN** the refusal appears only when no candidate reaches the minimum, and names each candidate with the version it reported

#### Scenario: An explicit interpreter is not searched around
- **WHEN** `KEEL_PYTHON` names an interpreter
- **THEN** Keel uses it and tries no other candidate

### Requirement: DSH is a target that shares Codex's repository surface

Accept `--target dsh` for init, install, check, doctor, clear, uninstall, capabilities and project. Use exactly Codex's repository files and no DSH-only protocol or skills. Capabilities and project MUST name dsh and show all six behaviors as manual, citing the absence of session-start, resume and compaction hooks in factory profiles and the AGENTS.md bootstrap entry.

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

Keel MUST accept `--target agy` for capabilities, project, init, install, check, doctor, clear, uninstall and install_to_repo.py. Use AGENTS.md and `.agents/skills/openspec-*` while reporting AGY plugin configuration and probed capabilities. Doctor inspects only `.agents/skills`, reports missing surfaces even when legacy Codex skills or CODEX_HOME prompts exist, and names `--target agy` in remedies.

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
