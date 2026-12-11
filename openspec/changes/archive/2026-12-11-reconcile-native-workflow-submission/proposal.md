## Why

A Codex turn can start while Keel still has only a pending claim. If the native response is lost, the workflow cannot recover the exact execution even when Codex has durable history. This blocks automatic recovery in #544.

## What Changes

- Record a unique native message identifier and a digest of the exact input for new explicit attempts on the verified native version.
- Resolve a pending claim through read-only history when the exact message belongs to the original thread and begins a unique native turn.
- Let a matching repeat record that original acknowledgement for later use when the endpoint is offline. Keep missing, ambiguous, stale and older uncorrelated claims pending.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: Recover an original submission from native history without resending its input.

## Impact

The existing workflow delivery and result commands gain recovery for an accepted Codex submission whose response was lost. The change uses the existing role, socket, worktree and claim checks. Kaiwu Flow owns task scheduling, effect reconciliation and deployment writer revocation. This change establishes submission and result evidence for that process.
