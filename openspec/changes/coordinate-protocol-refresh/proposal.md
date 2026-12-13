## Why

In #632, four worktrees independently generated the same protocol upgrade diff. Context loss and write guards also make it hard to tell which checkouts are pending.

## What Changes

- Inventory current, target and effective versions from the repository and invoking session.
- Coordinate explicitly enabled refreshes by Git common directory.
- Preserve local edits, protect active tasks and hold an upgrade when the new protocol cannot be verified.

## Capabilities

### New Capabilities

- `keel-repository-protocol-upgrades` coordinates repository-wide version checks and authorized upgrades.

## Impact

Keel context, repository protocol installation and a status and refresh CLI for multiple checkouts.
