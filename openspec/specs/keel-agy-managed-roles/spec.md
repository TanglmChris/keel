# keel-agy-managed-roles Specification

## Purpose

Define Keel's daemonless managed Google Antigravity (AGY) role lifecycle (`keel agy list|status|start|deliver|handover|drain`), per-role lock serialization, conservative permission and sandbox enforcement, idempotent delivery claims with offline structured task results, verified hand-over, and `keel tick` wake integration over on-demand `agy acp --stdio`.

## Requirements

### Requirement: Managed AGY roles have explicit ownership and offline inspection

An AGY role MUST record `sessionId`, canonical `worktree`, `mode` and `sandbox: true` at `<chat-root>/agy-roles/<role>.json`. `agy list` and `agy status --role <role> --record <id>` MUST read registrations and receipts offline without starting ACP. Start MUST require a unique existing binding in `roles.json`, refuse an existing or pending registration, and record `starting` before `session/new`.

#### Scenario: Managed AGY role starts and persists ownership
- **WHEN** `keel agy start --repo <worktree> --role <role> --json` runs for a uniquely bound role with no existing registration
- **THEN** Keel spawns `agy acp --stdio --sandbox --disable-telemetry`, calls `initialize` and `session/new` for that canonical worktree, persists `{ role, worktree, sessionId, mode: "default", sandbox: true, state: "managed" }`, closes the ACP process, and exits 0

#### Scenario: Offline list and receipt status spawn no ACP host
- **WHEN** `keel agy list --repo <worktree> --json` or `keel agy status --repo <worktree> --role <role> --record <id> --json` runs with an unavailable `KEEL_AGY_BIN`
- **THEN** Keel reads the local role JSON without launching `agy acp` and returns the recorded roles or delivery receipt

#### Scenario: Start failure retains reservation and prevents duplicate creation
- **WHEN** `session/new` fails or times out during `keel agy start`
- **THEN** Keel exits nonzero, retains the `starting` reservation on disk, and refuses subsequent `start` attempts until explicitly inspected

### Requirement: Managed AGY delivery enforces client-side worktree ownership and serializes via per-role locks

AGY `deliver` and `handover` MUST serialize by an atomically owned role lock without a resident daemon. Recovery MUST preserve competing locks and wait on uncertain ownership. Before `session/resume` or `session/prompt`, verify the unique `roles.json` worktree binding and run `session/list`. Reject a listed session whose cwd differs from the recorded worktree. A blank session MAY continue to resume, with a clean failure if missing.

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

### Requirement: Managed AGY roles enforce conservative permissions and block unapproved tool requests

Start MUST default to AGY `default` with `--sandbox`. Only start accepts explicit `--mode default|accept-edits|auto|plan`. Persist the mode and reapply it through `session/set_config_option` on deliver and handover. Keel MUST NEVER pass `--dangerously-skip-permissions`. During non-interactive delivery, cancel or deny `session/request_permission`, persist `permission-blocked`, and exit nonzero without auto-approval.

#### Scenario: Explicit mode is validated and persisted across deliveries and handover
- **WHEN** a role starts with `--mode auto` (or another valid mode) and later runs `deliver` and `handover`
- **THEN** Keel applies `mode: "auto"` via `session/set_config_option` on the resumed session and on the handover successor, and rejects invalid `--mode` values before any stateful RPC

#### Scenario: Non-interactive permission request is denied and recorded as permission-blocked
- **WHEN** the ACP server sends a `session/request_permission` JSON-RPC request during `keel agy deliver`
- **THEN** Keel replies with a cancelled outcome, records `deliveries[record].state = "permission-blocked"` with the request summary, exits nonzero, and does not approve the tool call

### Requirement: Delivery claims prevent duplicate turns

Keel MUST persist a `pending` claim after session preparation and before `session/prompt`. Failed preparation MUST preserve existing claims. Repeated delivery of a `delivered` record MUST return its claim offline. A `pending` or `permission-blocked` claim MUST refuse automatic replay. On `end_turn`, Keel MUST persist the delivered outcome and any verified result before waiting for session cleanup.

#### Scenario: Duplicate delivery returns recorded claim without spawning ACP
- **WHEN** `keel agy deliver` is invoked twice for the same record ID after the first delivery succeeded
- **THEN** the second invocation returns `state: "already-delivered"` (or the recorded delivered claim) without invoking `agy acp`

#### Scenario: Pending or permission-blocked claim refuses automatic replay
- **WHEN** a prior delivery failed mid-turn (`pending`) or stopped on an unapproved tool (`permission-blocked`)
- **THEN** a subsequent `deliver` for that record refuses replay and preserves the recorded claim state

#### Scenario: A saved receipt is available offline
- **WHEN** `keel agy status --role <role> --record <id> --json` queries a recorded attempt
- **THEN** it reports the recorded delivery, including a historical result if present, without contacting ACP

#### Scenario: Native session preparation fails before submission
- **WHEN** AGY rejects resume or recorded configuration before `session/prompt`
- **THEN** Keel leaves the claim store intact. A later submission of the same record may attempt its first prompt after preparation succeeds.

#### Scenario: A verified prompt result arrives before session cleanup
- **WHEN** the original prompt returns a confirmed final result and native session cleanup is still pending
- **THEN** the result is already readable from the durable claim. The role lock remains held through cleanup.

### Requirement: Hand-over creates a verified successor

`keel agy handover` MUST refuse while the role is locked (`waiting`) or has an unresolved prior `handover`, MUST persist a pending handover record before calling `session/new`, MUST apply the role's persisted `mode`/`model` to the successor, and MUST inject the retained handover note once on the successor's next delivery.

#### Scenario: Hand-over replaces sessionId, preserves history, and injects note once
- **WHEN** `keel agy handover --repo <worktree> --role <role> --note "<note>" --json` runs on an idle managed AGY role followed by a `deliver`
- **THEN** the role moves to the new `sessionId` with the old session appended to `history`, the next `deliver` prepends the handover note to its prompt, and a subsequent delivery does not repeat the note
