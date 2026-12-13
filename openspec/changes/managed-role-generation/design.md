## Context

F1 — On cf7b2425, existing Codex handover requires a note, and historic attempts are not eligible for live workflow observation after replacement. Existing registration and operation locks, native read operations and atomic role store are reusable.

## Decisions

D1 — Owner on 2026-12-13 restricted replacement to verified self-owned roles. The Codex doctor is read-only. Query the recorded endpoint without resume. Report unreachable, unloaded, archived, active, policy mismatch, unresolved receipts, ownership conflicts or unknown evidence explicitly. No speculative discovery by path or name. Only an idle self-owned role with positive evidence can change.
D2 — reset and retire preview without --confirm. The confirmation digest binds original bytes, endpoint, native facts and action. Take existing locks, repeat verification, journal intent before creating a blank successor on the same endpoint and compare the policy. Commit generation and receipt history atomically. A confirmed pending operation with known successor may only reconcile that exact ID. An unknown successor blocks without automatic replay. A frontend or upgraded registration needs a separate decision. A missing native proof is a refusal, not permission to resume the old thread.
D3 — Keep original result identities available, deny new work during transition and after retirement. Preserve original guest and single-owner contracts. Old claims cannot be replayed into the successor.

## Risks / Trade-offs

Only the managed dispatcher is fenced. Independent writers require deployment control. A native server may not expose effective policy on a read. Such a server must report incomplete evidence. Do not switch real production roles in validation. Reuse the same host without copying authentication material.
