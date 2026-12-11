## MODIFIED Requirements

### Requirement: Observe the original managed Codex turn and terminal inventory

An explicitly requested receipt observation SHALL read the original thread and exact acknowledged turn, verifying its worktree. Report typed usage exhaustion separately from other failures, and report background terminal inventory independently. Missing identity, host evidence or partial inventory stays unknown where applicable. Issue only read requests. The evidence does not establish writer release or verified task completion.

#### Scenario: The original thread recorded a usage failure and still has tools
- **WHEN** the role has handed over and the old acknowledged turn reports a typed usage-limit failure with a background terminal present
- **THEN** the query reports resource exhaustion and a present background terminal for the original thread without resuming or changing it

#### Scenario: Submission or native evidence is incomplete
- **WHEN** a receipt is incomplete or existing native observations do not identify the exact turn or terminal inventory
- **THEN** the query reports the corresponding result as unknown without attempting replacement or replay

### Requirement: Qualify a Codex workflow attempt for single-host execution

Qualified Codex attempts MUST specify the supported contract, existing registered thread, approved registration ID and request digest. Verify the actual host version on first submission and pin request and exact text digests before native acceptance. A matching claim in the same role registration and Git common store returns the original receipt or explicit uncertainty. Conflicts, unsupported versions and non-comparable old claims MUST NOT start turns.

#### Scenario: A qualified attempt is accepted once
- **WHEN** a supported authenticated deployment submits a new request and repeats it exactly
- **THEN** Keel reports the original receipt for the repeat without starting another turn or requiring a live host

#### Scenario: A mixed version or request conflict is refused
- **WHEN** the requested protocol, actual host version, role registration, or request identity mismatches its verified boundary
- **THEN** qualified delivery refuses without starting a turn and a historical receipt remains readable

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
