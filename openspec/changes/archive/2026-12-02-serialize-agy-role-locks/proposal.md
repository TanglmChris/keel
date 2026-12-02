## Why

Two contenders for a managed AGY role can both acquire its lock when one reads the newly created file before the owner writes its PID. A second race lets stale-lock cleanup remove a replacement lock. Either race can put delivery and handover in flight together.

## What Changes

- Publish the role lock together with its owner identity.
- Recover a confirmed-dead owner using that owner's specific entry. Keep unreadable legacy locks in place and report the role as waiting.
- Verify the behavior through the AGY CLI with an isolated worktree and a substitute ACP host.

## Capabilities

### Modified Capabilities

- `keel-agy-managed-roles`: Enforce per-role mutual exclusion during acquisition, recovery and release.

## Impact

AGY role locking, host contract documentation and managed-host regression tests. Role registrations, delivery receipts and the CLI interface retain their existing format.
