## MODIFIED Requirements

### Requirement: Managed AGY delivery enforces client-side worktree ownership and serializes via per-role locks
Keel MUST serialize `deliver`, `handover`, and `drain` per AGY role using a per-role lock without running a resident daemon. Lock acquisition MUST publish owner identity atomically. Recovery MUST preserve another contender's lock and MUST wait when ownership cannot be established. Before calling `session/resume` or `session/prompt`, Keel MUST verify the role's unique `roles.json` worktree binding and query `session/list`. Whenever the session is listed, Keel MUST verify `entry.cwd === recorded.worktree` and refuse delivery on mismatch. Blank sessions MAY proceed to `session/resume` and MUST fail cleanly if missing.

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
