## Why

Keel needs a way to recover closeout work after a merge, an interrupted session, or a missing receipt. An open issue, a checked task, or a vanished branch alone cannot establish that the intended delivery was accepted (#636).

## What Changes

- Track the original issue, task and candidate together across local worktrees.
- Reconcile current tracker, branch, receipt, acceptance, OpenSpec, and declared temporary resource evidence. Report waiting items, their owners, and what would unblock them.
- Keep reconciliation and dry-runs read-only. An explicit close operation requires authority scoped to its target and a current positive decision, with a persisted intent and readback.
- Let a host resume observation and acknowledge stable risk IDs. Keep dispatch, business sign-off, resource deletion, and scheduling with their existing owners.

## Capabilities

### New Capabilities

- `keel-delivery-closeout`: Durable closeout and recovery for explicit delivery packages, with GitHub observations and linked Git worktrees.

## Impact

Adds workflow commands and an offline context pointer. Uses the existing Git common directory, workflow goals and result readers, OpenSpec completion evidence, and GitHub CLI. No new dependency or service.
