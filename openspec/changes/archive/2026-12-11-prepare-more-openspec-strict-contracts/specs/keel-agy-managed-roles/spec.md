## MODIFIED Requirements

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
