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

### Requirement: Opt in to a workflow result when delivering an owned Codex attempt

A caller SHALL request a workflow result with `keel codex deliver --record <attempt-id> --expect-result` for a managed role. Keel SHALL persist the opt-in and original execution identity before submitting the turn, instruct the role to return the matching `attemptId` and a non-empty string `result`, and retain the existing delivery deduplication and uncertainty behavior.

#### Scenario: Direct workflow delivery needs no chat assignment

- **WHEN** the caller opts in while delivering a new attempt to an existing authorized managed role and no chat todo exists for that ID
- **THEN** the original thread receives one prompt with the attempt ID and final-result instructions
- **AND THEN** repeat delivery of the same attempt retains the original receipt and starts no extra turn, and creates no chat todo or cursor

#### Scenario: An existing delivery cannot be retroactively enrolled

- **WHEN** the caller opts in for an existing plain delivery or a chat record, or retries a delivery with unknown submission
- **THEN** Keel keeps the existing claim and role state intact and starts no turn for that request

### Requirement: Read only the result of the original workflow attempt

`keel codex result --role <role> --record <attempt-id> --json` SHALL present the recorded delivery state and result observation separately. Keel SHALL return result text only for an opted-in original turn that is verified completed and whose final answer matches that attempt. The read SHALL keep the workflow, chat, and receipt state intact and use bounded native reads.

#### Scenario: The original owned turn has a matching result

- **WHEN** the original role, worktree, thread, and endpoint generation still agree with the opted-in receipt and the exact turn completed with a matching final answer
- **THEN** Keel reports `available` with the text and original thread and turn
- **AND THEN** repeated reads return the same result without starting a turn, writing a receipt, or recording workflow acceptance

#### Scenario: Native completion, result availability, and reachability remain distinct

- **WHEN** the original turn is running, completed without a valid final result, or has a verified failure
- **THEN** Keel reports `pending` with `turn-in-progress`, `unavailable` with `no-valid-final-result`, or `unavailable` with `turn-failed`, respectively, and returns no text
- **WHEN** the host is unreachable, the native observation is inconclusive, or submission is unknown
- **THEN** Keel reports `unknown` with the corresponding reason and preserves any known original receipt

#### Scenario: Unrelated and stale executions cannot provide a result

- **WHEN** there is no opted-in receipt, the result names a different attempt, the role or native ownership has changed, or a competing registration or transition makes ownership uncertain
- **THEN** Keel returns no result text and starts or resumes no turn
- **AND THEN** Keel discards a result read concurrently with an ownership change

#### Scenario: Existing chat result retrieval remains available

- **WHEN** a caller collects or reads an existing result through the original chat todo
- **THEN** the original chat command and recorded closure remain compatible and the standalone result command leaves those records untouched

### Requirement: Qualify a Codex workflow attempt for single-host execution

A caller opting into the versioned single-host contract MUST select the supported contract and registered existing native thread, and provide an approved registration ID and request digest. Keel MUST verify the version it observes at actual first submission and pin the caller digest and exact text digest in the original delivery claim before native acceptance. A retained matching claim in the same role registration and Git common store MUST provide the original receipt or preserve explicit uncertainty. A conflicting request, unsupported version or old claim without a comparable contract MUST NOT start a native turn.

#### Scenario: A qualified attempt is accepted once
- **WHEN** a supported authenticated deployment submits a new request and repeats it exactly
- **THEN** Keel reports the original receipt for the repeat without starting another turn or requiring a live host

#### Scenario: A mixed version or request conflict is refused
- **WHEN** the requested protocol, actual host version, role registration, or request identity mismatches its verified boundary
- **THEN** qualified delivery refuses without starting a turn and a historical receipt remains readable

### Requirement: Open a qualified Codex turn with read-only native operations

Keel MUST read only the original acknowledged turn for a qualified attempt. It MUST verify role, thread, worktree and endpoint generation before returning native items. Its capability response and native observations MUST distinguish unavailable evidence from verified support, and MUST keep stop-write separate from terminal status and results. A missing host or insufficient evidence MUST remain unknown.

#### Scenario: Reading the original turn is not input
- **WHEN** the workflow opens a qualified acknowledged attempt, including after deployment freezes its write entrance
- **THEN** it receives only the matched turn using native reads, and no new input or turn is initiated

#### Scenario: A finished turn does not release a live child writer
- **WHEN** an old tool child continues writing, or the host becomes unreachable
- **THEN** Keel never asserts that writing stopped, and the deployment must keep its protected resource occupied until independent stop or revocation evidence is available

### Requirement: Observe the unique final answer of a qualified Codex workflow turn

A qualified E1 result read MUST inspect the original completed turn using bounded, read-only item pagination. Every row inspected MUST belong to the recorded turn. Exactly one native agent final answer MUST exist and match the recorded attempt ID with nonblank result text. A known missing, mismatched or ambiguous answer MUST yield an unavailable result with no text. Incomplete evidence MUST leave the result unknown. Legacy result behavior remains in force for older receipts.

#### Scenario: A late tool item follows the original final answer
- **WHEN** the original acknowledged E1 turn has one final answer for its own attempt and later gains a non-answer item
- **THEN** result returns the same original text and receipt, without starting a turn or asserting deployment stop

#### Scenario: Native evidence cannot prove a unique matching answer
- **WHEN** the item stream contains another turn, a wrong attempt, no final answer, multiple final answers, or cannot be fully read
- **THEN** result withholds text, preserves the receipt, and distinguishes explicit invalid evidence from incomplete observation

### Requirement: Explicit managed AGY workflow attempts can report their original result

`keel agy deliver --role <role> --record <attempt-id> --expect-result --text <text>` MUST record its opt-in with the original delivery before the ACP prompt. The owned session's normally ended prompt can contribute one valid final JSON object containing the exact `attemptId` and a non-empty string `result`. Keel MUST preserve the delivery identity and deduplication. A missing or wrong-ID result, a permission denial, or unconfirmed delivery MUST NOT be treated as a result.

`keel agy result --role <role> --record <attempt-id> --json` MUST return the saved original receipt and a `resultObservation` without opening ACP, repeating the prompt or mutating the receipt. It MUST distinguish an available matching saved result, an unavailable result, and an unknown delivery or registration.

#### Scenario: A workflow attempt returns a result offline without a chat todo
- **WHEN** an owned managed AGY role receives an explicit result-enabled attempt and its session ends normally with a matching envelope
- **THEN** the stored claim binds the result to the original attempt and session, and the query returns it offline

#### Scenario: A duplicate or ambiguous claim starts no replacement attempt
- **WHEN** the same attempt is delivered again or an existing declaration is unreadable
- **THEN** Keel returns or preserves the prior claim without starting another prompt or backfilling an opt-in

#### Scenario: A mismatched final envelope provides no result
- **WHEN** the original session finishes with a different attempt ID, an invalid envelope, or an unapproved tool request
- **THEN** a later offline result query cannot report an available result

### Requirement: Query the result of an explicit attempt through a portable interface

`keel workflow result --role <role> --record <attempt-id> --json` SHALL query the exact
original explicit workflow attempt. It SHALL report role and record, delivery acknowledgement,
execution observation and result observation independently. It SHALL reuse existing checks
for original identity and ownership and SHALL NOT submit or resume work.

#### Scenario: One caller queries either verified adapter's original attempt
- **WHEN** an explicit managed Codex or AGY attempt yields a valid result for its original ID
- **THEN** the same command returns the requested identity, acknowledged delivery, completed execution, and the available result
- **AND THEN** repeated reads preserve both the response and durable records in a stable host state

#### Scenario: Execution and result evidence separate blockage and unknown states
- **WHEN** a known delivery completes without a valid result, fails with a typed resource limit, or hits a verified permission block
- **THEN** delivery stays acknowledged and execution reports completed or blocked, with a separate unavailable result
- **WHEN** the original host is unreachable or submission is uncertain
- **THEN** the query retains the delivery evidence and leaves unproved execution or result unknown

#### Scenario: No receipt or conflicting ownership never triggers input
- **WHEN** the record is absent or the registered ownership is ambiguous
- **THEN** the command reports unobserved or unknown as appropriate and returns no result bytes
- **AND THEN** neither adapter receives a submission, resume, or state mutation

### Requirement: Submit one explicit workflow attempt through its registered adapter

`keel workflow deliver --role <role> --record <attempt-id> --text <prompt> --json` SHALL choose
the unique managed adapter for the requested role and worktree, invoke its explicit-result path,
and return the original role, record and submission state. Delivery SHALL use that adapter's
existing ownership, policy, and claim checks.

#### Scenario: Registered adapters accept the same command
- **WHEN** the same caller submits a new explicit attempt to a managed Codex or AGY role
- **THEN** the chosen adapter submits at most one original execution and the portable response reports acknowledgement
- **AND THEN** the original ID resolves through the portable result command
- **AND THEN** a repeated request preserves the recorded attempt and starts no additional execution

#### Scenario: Waiting and uncertain delivery remain distinguishable
- **WHEN** the adapter reports a busy role, permission blockage, or cannot verify submission
- **THEN** the response reports waiting, blocked, or unknown as appropriate
- **AND THEN** a malformed or uncertain claim refuses replay and keeps its original bytes

#### Scenario: The caller cannot select another adapter or enroll a previous plain attempt
- **WHEN** the role has conflicting registrations, the attempt belongs to ordinary delivery, or a prior qualified attempt requires its contract
- **THEN** the request starts no execution and supplies no replacement configuration

### Requirement: A portable repeat can confirm a retained original acknowledgement offline

The portable submission interface SHALL return acknowledgement from a verified original
explicit Codex receipt without requiring a live endpoint. It SHALL verify current
ownership and original attempt identity and SHALL use the existing qualified delivery
admission for qualified attempts.

#### Scenario: The caller lost its response and the endpoint closed
- **WHEN** a portable caller repeats an explicitly enrolled delivered attempt whose local original owner and context are still verified
- **THEN** Keel acknowledges that original attempt without contacting the endpoint, altering its claim or starting another turn

#### Scenario: The local evidence does not establish a portable acknowledgement
- **WHEN** the original claim is uncertain, malformed, unqualified for result collection, belongs to another current owner, or requires an explicit stronger contract
- **THEN** the offline path yields no acknowledgement and the existing adapter checks still apply

### Requirement: Recover the original correlated Codex submission from read-only history

For a new explicit unqualified attempt on the verified Codex adapter, Keel SHALL retain a unique native message identifier and the exact input digest before sending. A pending attempt SHALL be resolved only when bounded read-only native history and current ownership establish the matching original starting user message in one exact turn. Missing, conflicting, stale or unsupported evidence SHALL keep the original claim uncertain and SHALL NOT authorize another input.

#### Scenario: The native host accepted an input but Keel lost the reply

- **WHEN** the original owned thread retains exactly one turn starting with the recorded client message identifier and matching input
- **THEN** the result command observes that exact original execution without modifying the pending record
- **AND THEN** an identical explicit delivery repeat may record the original acknowledgement so that a later offline repeat can confirm it
- **AND THEN** none of those operations sends another turn or resumes the thread

#### Scenario: A historical message cannot establish ownership of an execution

- **WHEN** two turns match the identifier, the input is different, the identifier is missing or appears only after the first item, or ownership or a complete bounded observation is unavailable
- **THEN** the original claim stays pending and no replacement input or turn is issued

#### Scenario: Older and qualified claims keep their existing admission

- **WHEN** the pending claim predates the correlation, belongs to an unverified native version, or requires the qualified workflow contract
- **THEN** the original adapter rules apply and the new observation does not rewrite the pending claim

### Requirement: Observe a typed AGY turn limit for an explicit attempt

Keel SHALL preserve the original explicit AGY attempt when its owned ACP prompt returns `max_tokens` or `max_turn_requests`. The portable query SHALL report acknowledged delivery, a resource-blocked execution and an unavailable result without starting input.

#### Scenario: An explicit prompt reaches a native turn limit

- **WHEN** its original ACP prompt returns a supported turn limit without a permission denial
- **THEN** the portable offline query reports `acknowledged` delivery, `blocked` execution with reason `resource-exhausted`, and no result text
- **AND THEN** another delivery using the same record confirms the previous acknowledgement without another prompt or a receipt rewrite

#### Scenario: Other observations retain their earlier meaning

- **WHEN** the prompt finishes normally, a permission request is blocked, or the reply does not prove a supported resource limit
- **THEN** the original success, permission, or uncertainty path applies
- **AND THEN** an ordinary AGY delivery does not gain a workflow result or a new retry path

### Requirement: Query background terminal evidence through the portable result interface

`keel workflow result --observe` SHALL include `backgroundTerminals` separately from execution and result. Keel SHALL read at most one page on the verified original Codex thread without writing, resuming, or submitting work. Unknown or unowned evidence SHALL remain `unknown`. The query SHALL NOT grant new write authority.

#### Scenario: A completed turn still has a background terminal

- **WHEN** the original Codex result is available and its owned thread lists a background terminal
- **THEN** the opt-in query returns `backgroundTerminals: present` alongside the existing completed execution and result

#### Scenario: Missing or limited evidence preserves the rest of the result

- **WHEN** the verified list is empty and ends without a cursor
- **THEN** the query reports `none-observed`
- **WHEN** the observation is unsupported, incomplete, unreachable, or the ownership changed
- **THEN** the observation is `unknown` and any independently verified execution and result remain readable

#### Scenario: Ordinary result reads do not query background terminals

- **WHEN** an existing caller omits `--observe`
- **THEN** execution, result, CLI response, and native reads retain their existing behavior
