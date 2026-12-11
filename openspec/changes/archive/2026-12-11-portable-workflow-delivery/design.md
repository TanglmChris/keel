## Context

- F1 — The portable result reader already resolves a managed role's unique adapter from local registration. Basis: PR #595 and `src/core/managed-role-owner.js`.
- F2 — Both adapters have an explicit result delivery path and a subprocess wrapper used by existing tick operations. Codex acknowledges an original turn. AGY returns after its ACP prompt and may record a permission block. Basis: current adapter sources and #593.
- F3 — Codex already rejects retroactive result enrollment and protects an existing qualified attempt's contract. AGY plain delivery replay can currently return acknowledgement to a result opt-in. Basis: the two adapter receipt checks.

## Decisions

- D1 — Use one `keel workflow deliver` command with repository, role, attempt ID, and prompt. Route only to the role's uniquely registered adapter, and request the existing workflow result contract. Rank or change no role. Basis: #544's portable dispatch goal and F1.
- D2 — Project acknowledged, waiting, permission-blocked, refused, and unknown submissions. Dispatch acknowledgement and query result remain separate. Preserve native approval, sandbox, worktree identity and qualified replay gates. Basis: F2 and the #544 authorization and no-replay invariants.
- D3 — Requests with an uncertain or malformed original claim continue to refuse replay; an attempt already used by ordinary AGY delivery cannot be retroactively attached to a result query. Reuse adapter wrapper and locks so direct and portable calls share the same claim. Basis: F3 and the existing Codex behavior.
- D4 — Keep the existing single-host qualified controller path for its pinned external contract. This increment delegates one explicit attempt to the configured host. Tick-boundary recovery, positive writer revocation, and durable approval waiting stay with #544. Basis: no change to existing execution authority was requested.

## Hidden Knowledge / Assumptions

None.

## Risks / Trade-offs

The portable command can return earlier on an asynchronously acknowledging host and returns after a prompt on AGY. Unknown outcomes stay attached to the original attempt. Callers query that attempt before any recovery decision.

## Open Questions

None.
