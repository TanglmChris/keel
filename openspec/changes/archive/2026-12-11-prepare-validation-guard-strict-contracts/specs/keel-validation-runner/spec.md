## MODIFIED Requirements

### Requirement: One scenario registry drives all validation entry points

The runner MUST keep one ordered registry in scripts/validation/registry.py for scenario, group and all validation. Scenario modules are grouped by responsibility and import shared helpers by name. package.json runs the test runner once without listing scenarios. A registration test asserts membership in the registry.

#### Scenario: Adding a scenario registers once

- **WHEN** a new validator scenario is added to the registry
- **THEN** it is reachable via `--scenario <name>` and included in `--all`
- **AND THEN** `package.json` needs no edit

#### Scenario: Single-scenario CLI stays stable

- **WHEN** an archived or active task Verify command invokes `--scenario <name>`
- **THEN** the invocation, exit-code semantics, and output behavior match the pre-runner contract

#### Scenario: Unknown scenario still fails loudly

- **WHEN** `--scenario` names an unregistered scenario
- **THEN** the runner reports the unknown name and exits non-zero

#### Scenario: Moving scenarios into modules changes no result

- **WHEN** the scenarios are split from one file into modules
- **THEN** the registry lists the same names in the same order, and `--all` prints the same verified count and the same skipped names as before the split

### Requirement: The full run is parallel, deterministic, and fail-loud

The runner MUST run baseline and every registered scenario with bounded parallelism and isolation allowed. Buffer output, report in registry order and summarize after all finish. Name failures and exit nonzero. Exit 3 is a skip only for an absent probed external runtime. Report each skip and reason separately from passes and failures.

#### Scenario: Parallel output never interleaves

- **WHEN** `--all` runs scenarios concurrently
- **THEN** each scenario's output is reported as one contiguous block in registry order
- **AND THEN** concurrency never changes pass/fail results relative to a sequential run

#### Scenario: One failure fails the run without hiding others

- **WHEN** at least one scenario fails during `--all`
- **THEN** the remaining scenarios still run
- **AND THEN** the summary names every failing scenario and the process exits non-zero

#### Scenario: Baseline validation is included

- **WHEN** `--all` runs
- **THEN** the baseline validation executes as part of the run
- **AND THEN** a baseline failure fails the run like a scenario failure

#### Scenario: An absent external runtime skips instead of failing

- **WHEN** a scenario's subject is a native runtime that is not installed on the host
- **THEN** it reports the skip with the runtime it needed and exits `3`, and `--all` reports the run as passing with that scenario named as skipped and excluded from the verified count
- **AND THEN** the same scenario still executes normally wherever that runtime is present

#### Scenario: Skipping is only for an absent runtime

- **WHEN** a scenario fails an assertion, cannot build a fixture, or behaves differently on the host platform
- **THEN** it fails, because the skip path is reserved for an absent external runtime
- **AND THEN** exit code `3` never stands for an unverified assertion

#### Scenario: A declared dependency is resolved from the package

- **WHEN** a scenario probes a CLI this package declares as a dependency, on a checkout that has installed its dependencies and has no such tool on `PATH`
- **THEN** the scenario runs, resolving the tool from the package's own installed dependencies
- **AND THEN** it neither fails nor skips for want of a `PATH` entry

#### Scenario: A tool that cannot be found is not a broken subject

- **WHEN** a probe cannot resolve the CLI it needs
- **THEN** it reports that the tool was not found and names the locations it searched
- **AND THEN** the message is distinct from the one a resolved tool's refusal produces, so the reader is not sent to a subject that has nothing wrong with it

#### Scenario: Dependency and rejection diagnostics identify different causes

- **WHEN** a scenario resolves a tool or diagnoses a failed probe
- **THEN** try the package's own declared dependency before PATH and run any scenario probing an installed dependency. Name locations searched when resolution fails. Report the tool's own response when it ran and refused. Never count a declared package dependency as an external-runtime skip.

### Requirement: A derived assertion set that collapses to empty fails instead of passing

Assert that each derived assertion set is nonempty and identify the derivation on failure. A missing packaged asset root MUST fail, naming the expected path instead of returning an empty set.

#### Scenario: A missing packaged asset root fails loudly

- **WHEN** a validator helper resolves a packaged asset root that does not exist
- **THEN** it fails and names the path it expected
- **AND THEN** it does not substitute an empty set that would let its callers pass

#### Scenario: An empty derived set is a failure, not a pass

- **WHEN** a scenario's assertions iterate a derived set that resolves to nothing
- **THEN** the scenario fails and identifies the derivation that produced nothing
- **AND THEN** the run does not report the scenario as verified

#### Scenario: The packaged schema install surface is actually verified

- **WHEN** the scenarios covering `keel --install`, `--uninstall`, and `--clear` assert on the packaged OpenSpec schema
- **THEN** they compare against the files the installer really reads, so a stop in writing or removing the schema fails the run
- **AND THEN** adding or renaming a packaged schema file changes what is asserted without a validator edit

#### Scenario: Retired distribution paths are not referenced

- **WHEN** the validator resolves a path under a distribution tree the repository asserts has been removed
- **THEN** that reference is a defect, because it can only ever resolve to nothing
- **AND THEN** the check that depended on it is either repointed at a real root or removed in favor of a check that runs

### Requirement: The suite does not write to the repository it validates

Validation MUST leave repository bytes unchanged. Use the source checkout only for read-only calls. Build fixtures of the required shape for mutating calls. Install tests MUST verify both the intended writes and paths the install must leave untouched.

#### Scenario: A run leaves the tree unchanged

- **WHEN** the full validation suite runs against a clean checkout
- **THEN** the repository is byte-identical afterwards
- **AND THEN** no marker, overlay, or generated surface is rewritten as a side effect of testing

#### Scenario: A mutating invocation against the repository root is refused

- **WHEN** a scenario passes the repository root to a Keel command that writes
- **THEN** the check fails, naming the scenario and the invocation
- **AND THEN** read-only invocations against the repository root remain legal

#### Scenario: Install behavior is proven on a fixture with the required shape

- **WHEN** a scenario needs Keel to classify a repository a particular way
- **THEN** it builds a fixture carrying the signals the classifier actually reads
- **AND THEN** it asserts both the effect under test and the absence of other writes

### Requirement: The one-message-many-failures assertion shape is counted

The runner MUST count sites in scripts/validate_plugin.py and scripts/validation where an if test is an or with at least one membership operand and one operand that is not a membership test, and its body consists of one or more report calls followed by exactly one return. Compare against the recorded count. Fail on increases naming new sites, and on decreases until the count is lowered. Review decides whether specific messages mislead.

#### Scenario: A newly added site fails the suite and is named
- **WHEN** an assertion of the counted shape is added to any validation module
- **THEN** the scenario fails, reports the count that was found against the recorded count, and names the added site
- **AND THEN** the recorded count is unchanged by the failure

#### Scenario: A stale recorded count fails when sites are fixed
- **WHEN** a counted site is split so that each failure carries its own message, and the recorded count is not lowered
- **THEN** the scenario fails and states that the recorded count is higher than what the files contain
- **AND THEN** lowering the recorded number to the measured one restores the pass

#### Scenario: The count is reported as a shape, not as defects
- **WHEN** the scenario reports the counted sites
- **THEN** the wording states that the count bounds a shape rather than asserting that each site is wrong

### Requirement: The published spec store is validated by the tool Keel ships

The validation runner MUST run the shipped OpenSpec validator in strict mode across the repository's published spec store. Require zero failing published specs, naming every failure and the validator version exercised. If no validator resolves, report a skip.

#### Scenario: A published spec that fails strict validation fails the suite
- **WHEN** validation runs and a spec in the published store does not pass strict validation
- **THEN** the suite fails naming that spec
- **AND THEN** the failure is not absorbed into a recorded count of known failures

#### Scenario: The store is asserted rather than a change
- **WHEN** validation covers strict spec validation
- **THEN** the assertion reads the published spec store
- **AND THEN** validating a change is not accepted as coverage of the store

#### Scenario: The validator that answered is named
- **WHEN** the strict store validation reports its result
- **THEN** it states the validator version it exercised

#### Scenario: No validator resolves
- **WHEN** no OpenSpec validator can be resolved
- **THEN** the scenario reports the skip rather than passing silently

### Requirement: A scenario name written into an active task contract is checked against the registry

The validation runner MUST scan every active change's tasks.md, excluding archives. Recognize scenario names after --scenario and backticked lowercase tokens in Verify or Commands M<n> checks asserting that something stays green. Report unregistered names with file and 1-indexed line. Prove both reference forms on controlled input even when no active task exists.

#### Scenario: An unregistered name in a regression check fails the suite
- **WHEN** an active change's `Verify` block declares a check asserting that a backticked name stays green, and no scenario by that name is registered
- **THEN** validation fails, naming the `tasks.md`, the line, and the name
- **AND THEN** the message states the two forms that are read as scenario references

#### Scenario: An unregistered name after `--scenario` fails the suite
- **WHEN** an active change's `tasks.md` names a scenario after `--scenario` and no scenario by that name is registered
- **THEN** validation fails, naming the file, the line, and the name

#### Scenario: Vocabulary that is not a scenario name is left alone
- **WHEN** a check names a gate stage, a diagnostic code, a skill, a capability, or a hook event in backticks
- **THEN** validation reports nothing, because those are not scenario references
- **AND THEN** a registered scenario named in either recognized form also reports nothing

#### Scenario: Archived changes are not scanned
- **WHEN** an archived change's `tasks.md` names a scenario that is no longer registered
- **THEN** validation reports nothing, because renaming a scenario does not make a completed record wrong

#### Scenario: An empty active set does not stand in for verification
- **WHEN** the repository has no active change, which is its normal state between changes
- **THEN** the scenario still asserts each recognized form against content it controls, and fails if the extractor stops reporting a planted unregistered name
- **AND THEN** the run does not report the check as verified on the strength of an empty scan

### Requirement: A scenario that constructs an environment removes only what it named

When modifying an environment for a scenario, the fixture MUST remove only the named item and verify the test precondition before assertions. If a required external runtime is unavailable, report it as a skip rather than a failure of the behavior under test.

#### Scenario: A named tool is removed from PATH without removing its neighbours

- **WHEN** a scenario needs a PATH on which a named tool does not resolve
- **THEN** every other executable on that PATH still resolves at the same search position, including the interpreter the scenario's own child processes require
- **AND THEN** the named tool does not resolve under any extension the host's lookup would consider

#### Scenario: A fixture that removed the interpreter reports a skip that names it

- **WHEN** a scenario has built its environment and the interpreter it needs does not resolve on it
- **THEN** it reports the skip contract, and the reason names the missing runtime
- **AND THEN** no failure is reported against the tool the scenario was constructed to assert about

#### Scenario: The construction is proven on a fixture carrying the layout, from both sides

- **WHEN** the suite asserts that this construction removes only what it named
- **THEN** it builds a directory holding both the named tool and the runtime, so the assertion holds on a host where the two never shared one
- **AND THEN** it asserts that the runtime survived and that the named tool is gone, because a construction that produced an empty directory would satisfy the second assertion alone

### Requirement: An assertion about a set is derived from that set

When asserting documentation describes a code-owned set, the suite MUST derive its members from the code and name any missing member in the failure. The prose count may remain unasserted.

#### Scenario: A document missing a member fails, naming it
- **WHEN** the code defines a set member the document does not name
- **THEN** the check fails and the diagnostic names that member
- **AND THEN** the diagnostic does not report a count

#### Scenario: Adding a member costs only the document
- **WHEN** a member is added to the set the code defines and the document names it
- **THEN** the check passes with no edit to the check itself
- **AND THEN** no assertion elsewhere requires a hand-updated number

### Requirement: The suite states what kind of evidence ran

The runner MUST classify every scenario as deterministic or stand-in host using markers derived from Keel sources. Only setting a marker counts. Successful all and group runs report both counts, `none on a real host` and docs/host-contract.md on the evidence line. The counts must sum to the verified total.

#### Scenario: A scenario that reaches a stand-in through a helper, a hook payload or a script is counted as one
- **WHEN** `validate_plugin.py --evidence` runs against the registry
- **THEN** `shift-cli-self-shift`, `chat-claude-hooks`, `codex-receiving` and `update-pack-install` are listed as run against a stand-in host, and `version-alignment` as deterministic
- **AND THEN** the two counts add up to the number of registered scenarios

#### Scenario: A scenario that only removes host variables is deterministic
- **WHEN** a scenario reaches the host's variables only through `chat_environment`, which removes them so that the suite does not inherit the running session's host, as `chat-core` does
- **THEN** `validate_plugin.py --evidence` lists it as deterministic

#### Scenario: A passing run states its evidence
- **WHEN** `validate_plugin.py --group docs` passes
- **THEN** its last line starts with `evidence:`, its two counts add up to the verified count, and it says `none on a real host` and names `docs/host-contract.md`
