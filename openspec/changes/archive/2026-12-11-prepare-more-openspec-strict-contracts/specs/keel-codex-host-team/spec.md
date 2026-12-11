## MODIFIED Requirements

### Requirement: Delivery and hand-over do not duplicate active work

Keel MUST target only the owned role. Persist claims, keep failures pending and wait on active turns. After verifying thread identity, return delivered claims before load checks and refuse unknown without resume. Only new records resume a `notLoaded` original on the same connection. Recheck ID, cwd and state before `turn/start`. Failures and unknowns start no work, replacement or policy change. Handover preserves its note, waits for the old role to finish and gains no implicit unload recovery.

#### Scenario: Delivery is repeated
- **WHEN** the same addressed record is processed twice, including after the managed thread unloads
- **THEN** one work turn is started and the duplicate returns the original claim without resuming the thread

#### Scenario: An owned role unloads between work rounds
- **WHEN** a new addressed record targets an identity-verified owned notLoaded thread
- **THEN** Keel resumes that same thread and starts a turn only after its identity and idle state are verified

#### Scenario: Recovery reveals active work or fails
- **WHEN** owned recovery reports active, fails, or returns mismatched identity
- **THEN** active work waits and failures refuse delivery, without turn/start or replacement creation

#### Scenario: A role is not owned
- **WHEN** registration, worktree or endpoint ownership cannot be verified
- **THEN** Keel neither resumes nor creates a thread for that request

### Requirement: Onboarding is explicit and preserves native policy

Before registration or migration, inspect the exact authorized role/thread/worktree/endpoint into a versioned plan. Registration MUST require one pre-existing canonical binding and no conflicting current, historical or pending thread owner. Write registration atomically while preserving native settings, history and worktree bindings. Delivery and recovery MUST preserve observed policy, including read-only review. Registered frontend handover MUST refuse replacement.

#### Scenario: Active same-runtime frontend is registered
- **WHEN** an explicitly authorized original thread is active on the selected runtime and its identity and policy can be inspected by id-only rejoin
- **THEN** registration leaves the running turn untouched and later delivery reports waiting rather than starting parallel work

#### Scenario: Explicit plan is stale or conflicts
- **WHEN** role binding, registry identity, native worktree/policy or unique thread ownership fails verification
- **THEN** apply fails without overwriting registration or starting a model turn

#### Scenario: Read-only reviewer receives work
- **WHEN** the original read-only frontend is registered and receives an addressed record
- **THEN** native read-only policy remains effective, actual work can complete, and repeated record delivery returns the original outcome without another turn

### Requirement: Endpoint migration has a verified native handoff

Migrate only the idle original with no pending input, tools or Goal. Inspect/apply MUST verify target identity, full history and policy without subscribing and persist intent before handoff. Preserve source writer protection. After unsubscribe, observe unload within a bound before acquisition. After target and registry checks, atomically update the endpoint and append audit, preserving role, history and claims. Unknown stays inspectable without blind retry, rollback or replacement.

#### Scenario: Target cold history cannot verify the plan
- **WHEN** the native target reports a different identity, worktree or full history during inspection or before apply intent
- **THEN** Keel refuses before source unsubscribe, does not resume the target and leaves the registry untouched

#### Scenario: Source unload follows unsubscribe asynchronously
- **WHEN** the original source is idle and reports its subscription canceled while the thread remains loaded
- **THEN** Keel waits using bounded read-only observations at the original source, and attempts acquisition once only after observing that same source thread unloaded

#### Scenario: Another source subscriber retains the writer
- **WHEN** the original source cannot be verified unloaded within the deadline, or target acquisition is otherwise rejected by the native writer
- **THEN** the old registration remains and the transition is reported unknown for explicit inspection, without restarting any process or retrying acquisition

#### Scenario: Source contains active work or pending input
- **WHEN** source turn, queue, terminal or Goal prevents a safe handoff
- **THEN** Keel refuses before transition intent without canceling or consuming the work

#### Scenario: Explicit reconciliation follows uncertain commit
- **WHEN** a migration outcome is unknown and the caller explicitly requests reconciliation
- **THEN** Keel verifies an already loaded original target, original completed-history prefix, native policy and source release before a registry CAS; an unloaded target causes refusal without retrying acquisition
