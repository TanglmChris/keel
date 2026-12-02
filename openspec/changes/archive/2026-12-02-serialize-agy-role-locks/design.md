## Context

- F1 — Commit `dcdbd33c` exposes an empty lock file between exclusive creation and the PID write. A controlled schedule let both delivery and handover acquire the lock. A competing stale remover also unlinks by the shared path after checking the earlier owner.

## Decisions

- D1 — Atomically publish a populated directory at the existing role lock path. Use a uniquely named owner entry, so removing a dead owner's entry can never delete a successor's. Remove the directory only when empty. Basis: the existing per-role serialization contract and F1.
- D2 — Preserve offline inspection and recovery for legacy lock files with a readable PID. An unreadable lock leaves ownership unknown and callers wait. Only an explicit `ESRCH` establishes that a PID is gone. Basis: Phase 3 decision D1 in the archived `agy-managed-roles` design.
- D3 — Exercise the public CLI against controlled filesystem states and the existing substitute ACP host. Keep role bindings, session identity, permissions, claims and other hosts outside this fix. Basis: the requested AGY release blocker and the existing managed-host suite.

## Risks / Trade-offs

Contenders can leave an empty directory if interrupted during cleanup. An empty new-format directory has no published owner and can be replaced. A damaged legacy lock requires explicit inspection because its owner cannot be established.
