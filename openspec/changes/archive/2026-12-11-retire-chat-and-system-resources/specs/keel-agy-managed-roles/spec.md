## ADDED Requirements

### Requirement: Delivery claims prevent duplicate turns

Keel MUST persist a `pending` delivery claim before calling `session/prompt`. Repeated delivery of a `delivered` record MUST return the existing claim offline without spawning `agy acp`. Delivery of an existing `pending` or `permission-blocked` claim MUST refuse automatic replay. On `end_turn`, Keel MUST persist `state: "delivered"`.

#### Scenario: Duplicate delivery returns recorded claim without spawning ACP
- **WHEN** `keel agy deliver` is invoked twice for the same record ID after the first delivery succeeded
- **THEN** the second invocation returns `state: "already-delivered"` (or the recorded delivered claim) without invoking `agy acp`

#### Scenario: Pending or permission-blocked claim refuses automatic replay
- **WHEN** a prior delivery failed mid-turn (`pending`) or stopped on an unapproved tool (`permission-blocked`)
- **THEN** a subsequent `deliver` for that record refuses replay and preserves the recorded claim state

#### Scenario: A saved receipt is available offline
- **WHEN** `keel agy status --role <role> --record <id> --json` queries a recorded attempt
- **THEN** it reports the recorded delivery, including a historical result if present, without contacting ACP

### Requirement: Hand-over creates a verified successor

`keel agy handover` MUST refuse while the role is locked (`waiting`) or has an unresolved prior `handover`, MUST persist a pending handover record before calling `session/new`, MUST apply the role's persisted `mode`/`model` to the successor, and MUST inject the retained handover note once on the successor's next delivery.

#### Scenario: Hand-over replaces sessionId, preserves history, and injects note once
- **WHEN** `keel agy handover --repo <worktree> --role <role> --note "<note>" --json` runs on an idle managed AGY role followed by a `deliver`
- **THEN** the role moves to the new `sessionId` with the old session appended to `history`, the next `deliver` prepends the handover note to its prompt, and a subsequent delivery does not repeat the note

## MODIFIED Requirements

### Requirement: Managed AGY delivery enforces client-side worktree ownership and serializes via per-role locks

Keel MUST serialize `deliver` and `handover` per AGY role using a per-role lock without running a resident daemon. Lock acquisition MUST publish owner identity atomically. Recovery MUST preserve another contender's lock and MUST wait when ownership cannot be established. Before calling `session/resume` or `session/prompt`, Keel MUST verify the role's unique `roles.json` worktree binding and query `session/list`. Whenever the session is listed, Keel MUST verify `entry.cwd === recorded.worktree` and refuse delivery on mismatch. Blank sessions MAY proceed to `session/resume` and MUST fail cleanly if missing.

#### Scenario: Active per-role lock causes caller to wait without starting parallel ACP work
- **WHEN** `keel agy deliver` or `keel agy handover` finds a live owner or a legacy lock whose ownership is unknown
- **THEN** Keel reports `{ state: "waiting", role, sessionId }`, preserves the lock, and starts no ACP process

#### Scenario: Concurrent recovery preserves a replacement role lock
- **WHEN** a role operation recovers a lock with a confirmed-dead owner and another contender acquires the same role during recovery
- **THEN** Keel preserves the contender's lock and only its owner may start ACP work

#### Scenario: Mismatched session cwd in session list refuses delivery
- **WHEN** `session/list` reports the role's `sessionId` with a `cwd` different from `recorded.worktree`
- **THEN** Keel refuses delivery with an ownership mismatch error before calling `session/resume` or `session/prompt`

#### Scenario: Blank session resumes cleanly for delayed first delivery
- **WHEN** a newly started managed AGY role has not completed its first turn and `session/list` omits its `sessionId`
- **THEN** `keel agy deliver` resumes that exact `sessionId` via `session/resume`, executes `session/prompt`, and records the delivery without creating a replacement session

## REMOVED Requirements

### Requirement: Delivery claims prevent duplicate turns and collect structured task results

**Reason**: The updated requirement covers the retained behavior after retirement.

### Requirement: Hand-over creates a verified successor and `keel tick` wakes managed AGY roles

**Reason**: The updated requirement covers the retained behavior after retirement.
