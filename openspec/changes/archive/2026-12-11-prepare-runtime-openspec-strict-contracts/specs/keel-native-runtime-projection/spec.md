## MODIFIED Requirements

### Requirement: Projected session state is reported to the user

Every SessionStart path MUST tell the agent to report projected status, selection and next action or fallback in its first reply, unasked. This supplements supported direct hook messaging. The projection MUST say it is disposable and OpenSpec and Git remain the authority. Reporting MUST NOT select an owner, record a fingerprint, or start execution.

#### Scenario: Ready projection is disclosed before work begins
- **WHEN** the SessionStart projection resolves a ready context with a selected change and task
- **THEN** the projected context instructs the agent to state that selection and its next action to the user in the agent's first response
- **AND THEN** the instruction does not authorize implementation, selection, or any write

#### Scenario: Non-ready projection is disclosed rather than silently absorbed
- **WHEN** the SessionStart projection resolves a context that is idle, ambiguous, or otherwise not ready
- **THEN** the projected context instructs the agent to state that status and its reasons to the user in the agent's first response
- **AND THEN** the projection still refuses to guess among candidate owners

#### Scenario: Degraded projection still reaches the human
- **WHEN** the SessionStart script emits its bounded fallback for a missing or incompatible Keel CLI, malformed Core output, or a timeout
- **THEN** the fallback text instructs the agent to tell the user that the projection failed and which manual command replaces it
- **AND THEN** the agent does not silently proceed as though continuity were established

#### Scenario: Resident protocol carries the rule without the plugin
- **WHEN** a repository follows the Keel resident protocol and no native plugin projection runs
- **THEN** the resident Session Start rule still requires the agent to state the context result to the user in its first response
- **AND THEN** continuity does not depend on the plugin being installed or loaded for the user to see where the work stands

#### Scenario: The agent restates the projection even when the host showed it
- **WHEN** the host renders the projection's human-visible message directly and the agent also receives the model-facing payload
- **THEN** the agent still states the projected context in its first response
- **AND THEN** the two channels are not treated as redundant, because the agent's restatement is what shows the user which state the agent is actually working from

### Requirement: SessionStart projection reaches the human directly

Every SessionStart path MUST emit projected status, selection, and next command through the supported human channel, including degraded cases. Keep model context and the agent's obligation to restate it. Without a host channel, retain the model payload alone. The hook always exits zero and MUST NOT block, write state, or choose among ambiguous owners.

#### Scenario: Ready projection is visible without a user message
- **WHEN** the SessionStart projection resolves a ready context with a selected change and task
- **THEN** the hook output carries a human-visible message naming that selection and its next command
- **AND THEN** the model-facing context payload is emitted unchanged in the same output

#### Scenario: Non-ready projection is visible to the human
- **WHEN** the SessionStart projection resolves an idle, ambiguous, or blocked context
- **THEN** the hook output carries a human-visible message naming that status and the explicit next command
- **AND THEN** the message does not name a guessed owner among candidates

#### Scenario: Degraded projection is visible rather than silent
- **WHEN** the SessionStart script emits its bounded fallback for a missing or incompatible Keel CLI, malformed Core output, or a timeout
- **THEN** the hook output carries a human-visible message stating that the projection failed and which manual command replaces it
- **AND THEN** the hook still exits 0 and leaves the session usable

#### Scenario: The human channel authorizes nothing
- **WHEN** a human-visible projection message is emitted for any status
- **THEN** no task is selected, no fingerprint is recorded, no goal is created, and no project state is written
- **AND THEN** the message states that the projection is disposable and that OpenSpec and Git remain the durable authority

### Requirement: The session projection reports runtime version alignment

SessionStart MUST compare the running plugin, its CLI and the stamped protocol by exact equality, locally and offline. When using a bundled CLI, include the CLI on PATH. Report disagreements in both channels. Name the remedy for each lagging version and use the same target selection as keel context.

#### Scenario: A stale runtime is reported on both channels
- **WHEN** the executing plugin, the CLI, and the repository's stamped protocol version are not all equal
- **THEN** the projection names each discovered version and states that they disagree
- **AND THEN** the statement appears on the human channel as well as the model payload, because updating the runtime is the person's action

#### Scenario: An aligned runtime says nothing
- **WHEN** every discoverable version is equal
- **THEN** the projection adds no version line to either channel
- **AND THEN** the rest of the projection is byte-identical to what it would have been without this capability

#### Scenario: A mismatch names how an update applies
- **WHEN** a version disagreement is reported
- **THEN** the report states that a session's hooks are fixed when it loads the plugin, so an updated plugin applies after `/reload-plugins` or at the next session start
- **AND THEN** it does not say that an update applies only after restarting

#### Scenario: A shadowing CLI on PATH is reported
- **WHEN** the hook runs the CLI its package ships, and the `keel` on PATH reports a different version
- **THEN** the drift report names that PATH version and states that it shadows the plugin's CLI for the agent's commands
- **AND THEN** it names removing the global package or updating it to the plugin's version, and runs neither

#### Scenario: No CLI on PATH is not drift
- **WHEN** the hook runs the CLI its package ships and no `keel` is on PATH
- **THEN** the projection adds no version line on that account

#### Scenario: A lagging protocol names the protocol refresh
- **WHEN** the plugin and the CLI report the same version and the repository's stamped protocol version is older
- **THEN** the drift report names `keel --install --target` with the repository's target
- **AND THEN** it does not name the plugin update command

#### Scenario: Keel's source repository names the branch, not a refresh
- **WHEN** the plugin and the CLI report the same version, the repository's stamped protocol version is older, and the repository is Keel's source repository
- **THEN** the drift report says the protocol block is the checked-out branch's version and that the branch is behind its default branch
- **AND THEN** it names neither `keel --install` nor a Protocol: line

#### Scenario: Drift remedy follows the component that lags

- **WHEN** one or more components are older than the newest observed version
- **THEN** name the native plugin update for the lagging plugin or CLI and keel --install --target <target> for the lagging protocol, omitting plugin update when only the protocol lags

#### Scenario: Source branches explain older protocol without installing

- **WHEN** the project is @christang/keel and contains plugins/keel
- **THEN** explain an older protocol as the checked-out branch lagging the default branch and omit installation and Protocol: advice

### Requirement: A Claude hook runs the newest installed compatible copy of itself

Before running its own logic, a Claude hook MUST inspect the local install record offline. Invoke another existing same-major, newer installation only if it contains this script. Preserve args, input, and environment, add handoff versions and root, and relay output, errors and status. Missing or unreadable record, ineligible versions, missing script, spawn failure, timeout or prior forwarding run the original logic. Codex MUST NOT forward.

#### Scenario: An installed update runs in the existing session
- **WHEN** a hook script loaded from version A runs while the install record names the same plugin at an existing version B greater than A with the same major
- **THEN** version B's copy of that script runs with the same input and its output is what the host receives

#### Scenario: A hand-off does not hand off again
- **WHEN** the script runs with the hand-off marker set
- **THEN** it runs its own logic without consulting the record

#### Scenario: An incompatible or missing install runs the loaded logic
- **WHEN** the recorded version has a different major, its tree lacks the script, its path does not exist, or spawning it fails
- **THEN** the loaded script's own logic runs and the host receives the same output it would have without this requirement

#### Scenario: An aligned session pays no hand-off
- **WHEN** the install record names the running package root
- **THEN** no process is spawned

### Requirement: The projection names the worktree role

keel context MUST report role as the current worktree's binding or null. Name a bound role in the projection. If only other worktrees have bindings, warn with keel role --set <name> in context, SessionStart and compaction. If the repo has no bindings, emit neither a role line nor a warning. Do not compare host session titles.

#### Scenario: A bound role is named
- **WHEN** the worktree is bound to `verify` and the SessionStart hook runs
- **THEN** `keel context --json` carries `role: verify` and the projection names `verify`

#### Scenario: An unbound worktree among bound ones is reminded
- **WHEN** another worktree of the repository is bound to `rtl` and this one has no role
- **THEN** `keel context` warns naming `keel role --set` and the projection carries the reminder

#### Scenario: A repository without repository roles is unchanged
- **WHEN** no worktree of the repository has a repository role
- **THEN** `keel context` carries `role: null` and neither warning nor projection line appears
