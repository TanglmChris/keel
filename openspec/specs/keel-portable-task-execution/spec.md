# keel-portable-task-execution Specification

## Purpose
Expose the identity and recorded chat closure of a Keel task by its original todo ID, independently of the native execution session.

## Requirements

### Requirement: Query a chat-backed task by its stable identity

For an existing todo, `keel chat show <id> --json` SHALL return a `task` member with `id` equal to the original todo ID and a chat `state` of `open` or `closed`. A closed task SHALL project `closureRecordId` from the first existing `done` record that targets the todo in the group's log order. For an open task, `closureRecordId` SHALL be null. The query SHALL preserve the existing record and reader information, and SHALL leave chat state and cursors untouched. A chat closure is an auditable declaration and does not verify an execution outcome.

#### Scenario: A task is queried before and after a completion reply
- **WHEN** a caller queries an open todo by ID and later queries that same ID after a reply creates a closure record
- **THEN** the query returns the same task ID, with open state and a null receipt before the reply, and closed state with the original closure record ID after it
- **AND THEN** repeated queries and group archival preserve the task identity and receipt

#### Scenario: Other records retain their existing response
- **WHEN** a caller queries a message or a closure record directly
- **THEN** the response retains its existing JSON representation without a task member

### Requirement: Inspect a durable managed Codex delivery receipt

Keel MUST bind new managed delivery claims to the recorded thread before submitting a turn and retain that thread with an acknowledgement. The managed role receipt query MUST use durable local claims. The query MUST NOT infer thread identity from the current role for an older claim or treat an uncertain submission as a native acknowledgement.

#### Scenario: The source role has handed over
- **WHEN** a receipt is queried by its record ID after a managed role changes thread
- **THEN** the query reports the recorded acknowledgement with the original thread and turn without contacting either native thread

#### Scenario: A claim is pending or predates the stored thread ID
- **WHEN** a claim has no acknowledgement or lacks its original thread reference
- **THEN** the query preserves known fields and explicitly reports unknown submission or missing provenance without creating or retrying a turn

### Requirement: Project delivery evidence in the portable task query

For a todo, `keel chat show <id> --json` SHALL include a sibling `delivery` object with a `state` of `unobserved`, `acknowledged` or `unknown`. The query SHALL use local durable evidence for the assignee and the original todo ID. It SHALL preserve chat closure and consult no native runtime. Delivery evidence SHALL NOT certify successful execution or authorize dispatch.

#### Scenario: An upper client reads the same task before and after delivery
- **WHEN** a todo has no observed submission and later acquires a durable acknowledgement
- **THEN** that same query reports unobserved and then acknowledged while keeping the original todo ID and chat state

#### Scenario: A native outcome is ambiguous or not observable
- **WHEN** a matching claim lacks an acknowledgement or the local receipt cannot be interpreted
- **THEN** the query reports unknown and retains the chat task
- **WHEN** no runtime evidence was captured for an assignee
- **THEN** the query reports unobserved without starting or retrying any work

### Requirement: Observe the original managed Codex turn and terminal inventory

With an explicitly requested native observation, the managed receipt query SHALL read the original native thread, verify its worktree and use the exact acknowledged turn identity. It SHALL distinguish usage exhaustion evidenced by the typed turn error from other failures and report the native background-terminal inventory separately. Missing identity, host evidence or partial inventory SHALL remain unknown where applicable. The query SHALL issue only read requests and SHALL NOT infer old-writer release or verified task completion.

#### Scenario: The original thread recorded a usage failure and still has tools
- **WHEN** the role has handed over and the old acknowledged turn reports a typed usage-limit failure with a background terminal present
- **THEN** the query reports resource exhaustion and a present background terminal for the original thread without resuming or changing it

#### Scenario: Submission or native evidence is incomplete
- **WHEN** a receipt is incomplete or existing native observations do not identify the exact turn or terminal inventory
- **THEN** the query reports the corresponding result as unknown without attempting replacement or replay

### Requirement: Bound native turn observation independently of transcript size

The managed receipt observation SHALL request lightweight paginated native turns without the turn items. It SHALL check successive pages for the exact saved turn ID and leave that turn unknown when the query budget ends or the cursor cannot safely continue.

#### Scenario: Recent turns precede the delivery
- **WHEN** the recorded turn is on a later page of native history
- **THEN** observation reads its outcome without asking for the transcript or turn items

#### Scenario: Native pagination cannot progress
- **WHEN** the cursor repeats or there is no matching turn within the read budget
- **THEN** the original receipt is preserved and the turn observation is unknown

### Requirement: Collect an explicitly reported result from the owned execution
The controller SHALL accept a result only from the exact completed native execution recorded for the current assigned task. An accepted result SHALL remain retrievable by the original todo ID. Receiving a result SHALL preserve existing worker permissions and task closure state.

#### Scenario: A read-only reviewer returns its result
- **WHEN** the current reviewer emits the requested final result envelope and the caller collects by todo ID
- **THEN** Keel persists the declared text once and the caller can read it after disconnecting the host

#### Scenario: A delayed execution no longer owns the task
- **WHEN** a previous thread, endpoint generation, mismatched turn or obsolete task supplies a result
- **THEN** Keel leaves the task without a newly accepted result

### Requirement: Managed Codex and AGY share exclusive role ownership
Keel MUST serialize managed Codex and AGY registration for the same canonical role within one Git common chat store. It MUST refuse an operation that would start or change execution when the other adapter has a registration for that role. An existing conflict MUST leave both registrations intact and MUST allow other roles to proceed independently.

#### Scenario: Registration establishes one managed host
- **WHEN** AGY start, Codex start, or Codex register attempts to register a role that another adapter has registered or is registering
- **THEN** the contender reports the conflict or pending registration before contacting its host

#### Scenario: Dual registration blocks delivery without blocking an independent role
- **WHEN** one role has both a Codex and an AGY registration and an addressed record is delivered through tick, drain, or the direct CLI
- **THEN** both hosts refuse that role before starting work, the registrations retain their bytes, and tick can deliver an independent role's addressed record

#### Scenario: One legal host receives a todo once under concurrent ticks
- **WHEN** concurrent ticks reach a todo for a role with exactly one managed host
- **THEN** at most one native turn starts for the todo and the acknowledged receipt can still be queried by its original ID

#### Scenario: A former role name still participates in managed ownership
- **WHEN** a role has been renamed in chat while a competing host still has the former name registered or its registration is in progress
- **THEN** the current name remains subject to that competing registration or lock before any native work starts

### Requirement: Portable managed receipt selection is consistent
Keel MUST apply the same original-record evidence selection to portable status and result collection. It MUST accept a single matching host receipt and preserve the existing native result checks. Competing evidence MUST leave the portable delivery state unknown, report the ownership conflict, and preserve both host receipts.

#### Scenario: A single original receipt is selected for status and collection
- **WHEN** multiple registrations exist but only one adapter has a receipt for the queried todo
- **THEN** show and collection use that same receipt and keep task closure independent

#### Scenario: Conflicting durable receipts are visible and cannot be collected
- **WHEN** both adapters have evidence for the same todo and Keel cannot establish a unique receipt
- **THEN** status reports unknown with a conflict reason, collection refuses before consulting either native host, and both receipts are preserved

#### Scenario: A null AGY registration contributes no readable task receipt
- **WHEN** a task has a readable Codex receipt and the other adapter's registration contains JSON null
- **THEN** status and collection report the original Codex receipt and leave the damaged file intact
