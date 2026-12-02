# Proposal: AGY Managed Roles over On-Demand ACP (`keel agy` + `keel tick`)

## Why

Keel `5.233.0` completed single-session Google Antigravity (AGY) support (native plugin manifest, `SessionStart` + `PreInvocation` mailbox notices, `PreToolUse` Touch/push guards, workflow skills, and bundled `keel agents agy`), leaving AGY without managed background role delivery, idle wake, or shift hand-over (`docs/host-contract.md` currently records AGY between-turn delivery as manual). Real-host probes on `agy 1.5.20` show that `agy acp --stdio` exposes durable JSON-RPC 2.0 session primitives (`session/new`, `session/list`, `session/resume`, `session/load`, `session/prompt`, `session/close`, `session/set_config_option`) sharing AGY's local conversation store without requiring a Keel-owned resident daemon.

## What Changes

- **Managed AGY role command surface (`keel agy`)**: Add `src/core/agy-host.js` and wire `keel agy list|status|start|deliver|handover|drain` in `bin/keel.js`, mirroring `keel codex`'s explicit-ownership and durable-claim model using on-demand `agy acp --stdio` child processes guarded by per-role locks (no resident daemon).
- **Explicit worktree ownership & client-side `cwd` verification**: Record `{ role, worktree, sessionId, mode, sandbox, model, state, deliveries, history, note }` per role under `<chat-root>/agy-roles/<role>.json`. Because `agy 1.5.20` ignores `cwd` filter params on `session/list` and accepts mismatched `cwd` on `session/resume`, Keel enforces `cwd === recorded.worktree` client-side before resuming or delivering.
- **Conservative permission & sandbox boundary**: Default new managed AGY roles to AGY native mode `default` with `--sandbox`, allow explicit startup `--mode default|accept-edits|auto|plan` persisted on the role record and reapplied on every `deliver` and `handover`, never pass `--dangerously-skip-permissions`, and deny any incoming ACP `session/request_permission` during non-interactive runs, recording the delivery claim as `permission-blocked` for human intervention.
- **Durable delivery claims, structured task-result collection, and `keel tick` integration**: Wire `agyHost.wakeManaged(where)` into `src/core/tick.js` (and skip managed AGY roles in `wakeEnded` so they never fall through to Claude CLI resume), persist pending/delivered/permission-blocked claims so repeated runs never duplicate turns, and capture structured `{ taskId, result }` answers for `keel chat show <todo-id> --json`.
- **Capabilities, documentation, and validation**: Add `host.managedRoles` (`manual`) to `keel capabilities --target agy`, update `AGENTS.md` (preserving the `<= 24,000`-byte AGY cap), `docs/host-contract.md`, `docs/cli-team.md`, `docs/cli-team.zh-CN.md`, `README.md`, and `README.zh-CN.md`, and add stand-in ACP host validation scenarios plus real-host two-role verification.

## Capabilities

### New Capabilities
- `keel-agy-managed-roles`: Managed AGY roles over on-demand `agy acp --stdio` with explicit worktree ownership, per-role serialization, conservative permission-mode persistence, durable delivery claims, structured task results, `keel tick` wake, and shift hand-over.

### Modified Capabilities
- `keel-target-surface-diagnostics`: Report `host.managedRoles` at `manual` level in `keel capabilities --target agy` and `keel --doctor --target agy` while preserving conservative runtime-evidence boundaries.

## Non-Goals

- Building a Keel-owned resident background daemon or Unix socket wrapper around `agy acp`.
- Allowing `--dangerously-skip-permissions` or auto-approving `session/request_permission` in non-interactive delivery.
- Concurrent foreground interactive + background managed sharing of the same AGY session (managed AGY roles are serialized under Keel's per-role lock).
- Adopting arbitrary existing interactive AGY conversations or migrating across endpoints (explicit onboarding/migration can be evaluated separately if needed).
- Adding AGY compaction hooks (AGY `1.5.20` exposes no compaction hook event).
- Extending `keel --update` to AGY plugin installations or adding `agy` to `keel/config.yaml`'s `external_agents:`.

## Impact

- New core module: `src/core/agy-host.js`
- Modified core modules & CLI: `bin/keel.js`, `src/core/tick.js`, `src/core/capabilities.js`, `src/core/chat/cli.js`
- Updated docs & protocol: `AGENTS.md`, `docs/host-contract.md`, `docs/cli-team.md`, `docs/cli-team.zh-CN.md`, `README.md`, `README.zh-CN.md`
- New/updated validation: `scripts/validation/agy.py`, `scripts/validation/registry.py`, `scripts/validation/docs.py`
