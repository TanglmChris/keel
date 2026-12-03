## ADDED Requirements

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
