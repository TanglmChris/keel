# keel-agy-managed-roles Specification

## Purpose

Define Keel's daemonless managed Google Antigravity (AGY) role lifecycle (`keel agy list|status|start|deliver|handover|drain`), per-role lock serialization, conservative permission and sandbox enforcement, idempotent delivery claims with offline structured task results, verified hand-over, and `keel tick` wake integration over on-demand `agy acp --stdio`.

## Requirements

### Requirement: Managed AGY roles have explicit ownership and offline inspection
Keel MUST manage AGY roles under `<chat-root>/agy-roles/<role>.json` with an explicitly recorded `sessionId`, canonical `worktree`, `mode`, and `sandbox: true`. `keel agy list` MUST inspect local managed AGY role registrations offline without spawning `agy acp`, and `keel agy status --role <role> --record <id>` MUST read durable delivery receipts offline. Starting a managed AGY role MUST require a unique pre-existing worktree binding in `roles.json`, MUST refuse when a registration or pending creation already exists, and MUST persist a `starting` reservation before invoking `session/new`.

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

### Requirement: Managed AGY roles enforce conservative permissions and block unapproved tool requests
Keel MUST default managed AGY roles to native mode `default` with `--sandbox`, MUST accept only explicit `--mode default|accept-edits|auto|plan` at `start`, MUST persist that mode and reapply it via `session/set_config_option` on every `deliver` and `handover`, and MUST NEVER pass `--dangerously-skip-permissions`. During non-interactive delivery, if the ACP server sends `session/request_permission`, Keel MUST cancel/deny the request, MUST record the delivery claim as `state: "permission-blocked"`, and MUST exit nonzero without auto-approving.

#### Scenario: Explicit mode is validated and persisted across deliveries and handover
- **WHEN** a role starts with `--mode auto` (or another valid mode) and later runs `deliver` and `handover`
- **THEN** Keel applies `mode: "auto"` via `session/set_config_option` on the resumed session and on the handover successor, and rejects invalid `--mode` values before any stateful RPC

#### Scenario: Non-interactive permission request is denied and recorded as permission-blocked
- **WHEN** the ACP server sends a `session/request_permission` JSON-RPC request during `keel agy deliver`
- **THEN** Keel replies with a cancelled outcome, records `deliveries[record].state = "permission-blocked"` with the request summary, exits nonzero, and does not approve the tool call

### Requirement: Delivery claims prevent duplicate turns and collect structured task results
Keel MUST persist a `pending` delivery claim before calling `session/prompt`. Repeated delivery of a `delivered` record MUST return the existing claim offline without spawning `agy acp`. Delivery of an existing `pending` or `permission-blocked` claim MUST refuse automatic replay. On `end_turn`, Keel MUST persist `state: "delivered"` and, when the record is an active assigned `todo` whose final assistant text is a valid `{ taskId, result }` JSON envelope matching the record ID, MUST persist the extracted result so `keel chat show <todo-id> --json` reports it offline.

#### Scenario: Duplicate delivery returns recorded claim without spawning ACP
- **WHEN** `keel agy deliver` is invoked twice for the same record ID after the first delivery succeeded
- **THEN** the second invocation returns `state: "already-delivered"` (or the recorded delivered claim) without invoking `agy acp`

#### Scenario: Pending or permission-blocked claim refuses automatic replay
- **WHEN** a prior delivery failed mid-turn (`pending`) or stopped on an unapproved tool (`permission-blocked`)
- **THEN** a subsequent `deliver` or `drain` for that record refuses replay and preserves the recorded claim state

#### Scenario: Structured todo task result is readable offline via keel chat show
- **WHEN** an addressed active `todo` receives a final assistant message containing `{"taskId":"<id>","result":"<report>"}`
- **THEN** `keel agy deliver` stores the result on the delivery claim and `keel chat show <id> --json` surfaces the recorded delivery and result without contacting `agy acp`

### Requirement: Hand-over creates a verified successor and `keel tick` wakes managed AGY roles
`keel agy handover` MUST refuse while the role is locked (`waiting`) or has an unresolved prior `handover`, MUST persist a pending handover record before calling `session/new`, MUST apply the role's persisted `mode`/`model` to the successor, and MUST inject the retained handover note once on the successor's next delivery. `keel tick` MUST wake managed AGY roles with unread waking records via `agyHost.wakeManaged` and MUST NOT pass managed AGY roles to Claude's `wakeEnded` CLI resume path.

#### Scenario: Hand-over replaces sessionId, preserves history, and injects note once
- **WHEN** `keel agy handover --repo <worktree> --role <role> --note "<note>" --json` runs on an idle managed AGY role followed by a `deliver`
- **THEN** the role moves to the new `sessionId` with the old session appended to `history`, the next `deliver` prepends the handover note to its prompt, and a subsequent delivery does not repeat the note

#### Scenario: `keel tick` delivers to managed AGY roles without invoking Claude resume
- **WHEN** `keel tick` runs in a repository with a registered managed AGY role that has an unread waking chat record
- **THEN** `keel tick` delivers the record through `keel agy` (reported under `result.agy`), leaves Claude `wakeEnded` untouched for that role, and preserves existing Claude and Codex wake behavior
