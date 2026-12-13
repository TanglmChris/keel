## Context

- F1 — Workflow delivery and result already distinguish submission, execution and receipts. None of these observations proves business acceptance.
- F2 — The Git common directory is already the local owner of cross-worktree role data. Native projections are disposable and Keel delegates scheduling to its host.

## Decisions

- D1 — Record a goal once with stable ID, owner, acceptor, criteria, wall-clock start, optional absolute deadline and optional estimate. Append deadline revisions with reasons. Keep attempts and observations under the original goal across worktrees and hosts.
- D2 — Link attempt IDs and roles to existing workflow results. Manual attempts and project evidence are explicit. A verified receipt and business acceptance are separate events. Include phase timestamps and report gaps without attributing them to idle time.
- D3 — Compute first failure, missing-receipt threshold and past-deadline alerts from current state. A repository can choose a threshold with a checked-in delivery goal config. Allow stable IDs and acknowledgement after polling. An accepted goal or superseded deadline retires stale pending alerts.
- D4 — Keep polling and sending in the host. Expose a read-only due summary in context, and make standalone CLI checks useful without any scheduler. An acknowledgement records a host-reported send rather than signing off on the goal.

## Failure handling

Per-goal writes are serialized and atomically replaced. Ambiguous states and missing legacy timestamps stay unknown. Regenerate alerts from evidence on every check. A host that sends alerts uses the event ID for deduplication across interrupted sends.
