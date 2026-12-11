## Context

- F1 — In evidence/codex-0.177.1.txt the host reported `waitingOnApproval` on two `thread/read` snapshots while an approval request for the original turn was pending. After the request was declined, the same turn completed and the thread was idle.
- F2 — The portable query already verifies the original thread and worktree, looks up the exact original turn, and discards observations after ownership changes. AGY's saved permission-blocked outcome does not establish a live approval wait.

## Decisions

- D1 — Include `approval` only with `workflow result --observe`. Report `waiting` for native `waitingOnApproval` on an active thread when the exact original turn is still in progress. Report `none-observed` for an in-progress original turn when active flags are available and omit native approval. Preserve `unknown` for missing, unsupported, unowned or historical evidence. Basis: F1 and F2.
- D2 — Reuse the native response from the existing thread read and the current turn lookup. Leave delivery, execution, result, background activity, actual approval handling, and writer authority independent. Basis: F2 and the existing portable contract.

## Expectation alignment

Existing #535 and #544 direction covers this read-only capability. No new user or deployment choice is needed. Live approval routing, writer fencing, and operation of production are outside this slice and remain owned by #544.

## Risks / Trade-offs

The approval state is time-sensitive. It describes the host evidence observed by this read. A portable client cannot use it as authority to approve, retry, or start a new writer.
