# keel-portable-task-execution Specification

## Purpose
Expose the identity and recorded chat closure of a Keel task by its original todo ID, independently of the native execution session.

## Requirements

### Requirement: Inspect a durable managed Codex delivery receipt

Keel MUST bind new managed delivery claims to the recorded thread before submitting a turn and retain that thread with an acknowledgement. The managed role receipt query MUST use durable local claims. The query MUST NOT infer thread identity from the current role for an older claim or treat an uncertain submission as a native acknowledgement.

#### Scenario: The source role has handed over
- **WHEN** a receipt is queried by its record ID after a managed role changes thread
- **THEN** the query reports the recorded acknowledgement with the original thread and turn without contacting either native thread

#### Scenario: A claim is pending or predates the stored thread ID
- **WHEN** a claim has no acknowledgement or lacks its original thread reference
- **THEN** the query preserves known fields and explicitly reports unknown submission or missing provenance without creating or retrying a turn

### Requirement: Observe the original managed Codex turn and terminal inventory

An explicitly requested receipt observation SHALL read the original thread and exact acknowledged turn, verifying its worktree. Report typed usage exhaustion separately from other failures, and report background terminal inventory independently. Missing identity, host evidence or partial inventory stays unknown where applicable. Issue only read requests. The evidence does not establish writer release or verified task completion.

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

Qualified Codex attempts MUST specify the supported contract, existing registered thread, approved registration ID and request digest. Verify the actual host version on first submission and pin request and exact text digests before native acceptance. A matching claim in the same role registration and Git common store returns the original receipt or explicit uncertainty. Conflicts, unsupported versions and non-comparable old claims MUST NOT start turns.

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

`keel agy deliver --expect-result` MUST enroll the original attempt before ACP. Accept one final JSON object with the exact `attemptId` and nonblank string `result` from a normally ended owned prompt. Keep identity and deduplication. Missing or wrong-ID text, denial and unconfirmed delivery yield no result. `keel agy result --role <role> --record <attempt-id> --json` MUST return the original receipt and available, unavailable or unknown `resultObservation` offline without replay or writes.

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

- **WHEN** the prompt finishes normally, a permission request is blocked, or the reply fails to prove a recognized terminal outcome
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

### Requirement: Observe native approval waits through the portable result interface

`keel workflow result --observe` SHALL report `approval` alongside independent delivery, execution and result evidence. The Codex adapter SHALL use the existing native thread read and verified original turn, with no new native operation. An active native approval flag applies only when the exact original attempt is still in progress. An unsupported, historical, incomplete, or unowned observation SHALL remain `unknown`. Default queries SHALL omit the field.

#### Scenario: An original Codex attempt is awaiting approval

- **WHEN** the verified original Codex turn remains in progress and its active thread reports `waitingOnApproval`
- **THEN** the opt-in query reports `approval: waiting` alongside the existing running execution and pending result

#### Scenario: The host reports other activity or lacks attributable evidence

- **WHEN** the verified original turn is in progress and the active thread lists flags without `waitingOnApproval`
- **THEN** the opt-in query reports `approval: none-observed`
- **WHEN** active flags are missing, the original turn is historical, or the evidence or ownership is unavailable
- **THEN** the opt-in query reports `approval: unknown` without altering independently verified results

#### Scenario: Observing never decides the approval

- **WHEN** a caller reads live approval evidence
- **THEN** the query starts no turn, replies to no native request, modifies no claim, and grants no writer authority

#### Scenario: An approval listener reconnects to its existing app-server

- **WHEN** the same qualified Codex app-server retains the original pending request and a native client attaches to its exact thread
- **THEN** the portable query continues to report the original wait independently of native approval handling

#### Scenario: The app-server reports the original turn interrupted after restart

- **WHEN** the restarted host reports the original turn interrupted and has no pending approval for it
- **THEN** the query retains the original acknowledgement, reports the interrupted execution, and leaves approval unknown without assigning a new execution

### Requirement: Observe native AGY refusal or cancellation for the original attempt

Keel SHALL retain a confirmed `refusal` or `cancelled` outcome for the original explicit AGY workflow attempt. It SHALL report acknowledged delivery, a failed execution with reason `refused` or `interrupted` respectively, and an unavailable result. An unrecognized or absent native reply SHALL remain unknown.

#### Scenario: The native host explicitly stops the attempt before completion

- **WHEN** the original AGY prompt reports a refusal or cancellation
- **THEN** the query can report the saved outcome offline without returning partial text or dispatching a second prompt
- **AND THEN** repeating delivery with that record confirms the original acknowledgement

### Requirement: Report typed native model unavailability on the original attempt

When the exact acknowledged Codex turn reports a failed state with native `modelNotFound`, the portable result SHALL report failed execution for reason `model-unavailable` and an unavailable result. It SHALL preserve the original acknowledgement and leave untyped or unsupported failures to their existing observation paths.

#### Scenario: The original native model is unavailable

- **WHEN** the verified original Codex turn failed with native `modelNotFound`
- **THEN** the portable read reports `failed/model-unavailable`, keeps acknowledged delivery, and returns no result text
- **AND THEN** the query starts no model requests and changes no receipt

#### Scenario: A different native failure or a textual resemblance

- **WHEN** the turn contains another error type or only a text message about a model
- **THEN** the portable result retains the existing native failure or unknown observation

### Requirement: Upgrade an existing managed Codex registration in place
Keel SHALL support explicit plan inspection, application and guarded withdrawal on a quiescent managed original thread. Qualification MUST bind the exact role, checkout, endpoint generation, original thread, approved policy, verified E1 version and inspected history. It MUST preserve existing deliveries, history and migration audit and MUST NOT create a turn or change native settings.

#### Scenario: Upgrade a legacy or migrated role
- **WHEN** the approved plan still matches the original managed role and live host
- **THEN** capabilities reports support with that plan ID and repeating application retains a single upgrade
- **AND THEN** the existing original receipts stay readable and a new matching E1 attempt runs once across retries

#### Scenario: Evidence is incomplete or changed
- **WHEN** ownership, binding, idle state, queue, Goal, terminals, host, policy, history, migration state or plan cannot be verified
- **THEN** qualification fails without overwriting the registration or sending input

#### Scenario: A new migration changes generation
- **WHEN** the upgraded endpoint migrates again
- **THEN** the earlier plan cannot qualify a new workflow attempt even if the socket path is reused

#### Scenario: Withdraw an unused upgrade
- **WHEN** the exact upgrade is withdrawn before any change to its prior registry or native evidence
- **THEN** the prior managed state is restored and later withdrawal with stale evidence cannot discard a delivery
