## Context

- F1 — The same native portably enrolled Codex attempt has a retained delivered claim after the orchestrator's process exits before committing its local intent. With the endpoint gone, result still reports acknowledged delivery, and deliver reports submission unknown. Basis: isolated real Codex 0.175.0 restart reproduction and #544.
- F2 — AGY already confirms an explicit known duplicate offline. Codex's qualified contract has its own verified replay path. Basis: the portable adapter sources and tests.

## Decisions

- D1 — Add an offline acknowledgement path to the portable entry only for an explicit, unqualified original Codex receipt under verified ownership. Reuse the existing exact role, worktree, thread, socket generation, migration and stable file checks. Basis: #544 and F1.
- D2 — A local confirmation supplies only submission evidence. Other requests follow existing behavior, including prior qualified contracts, previous plain claims, and unknown or damaged claims. Basis: #544's no-replay and identity constraints and F2.
- D3 — Verify with both the public protocol fixture and the real controller restart reproduction. Basis: the two failure windows are visible from the client and local claim.

## Hidden Knowledge / Assumptions

None.

## Open Questions

None.
