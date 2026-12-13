## Why

Retry and handoff records cannot measure the time between accepting a business request and its acceptance. #630 asks Keel to preserve that budget across worktrees and hosts and report actionable exceptions.

## What Changes

- Give each delivery goal an ID, owner, acceptance criteria and event history.
- Preserve the original deadline and track retries, receipt evidence and explicit sign-off.
- Expose due alerts with stable IDs so a trusted host can poll and acknowledge them. A local check presents pending alerts when background polling is unavailable.

## Capabilities

### New Capabilities

- `keel-delivery-goals` records goals, attempts, elapsed time, evidence and notifications.

## Impact

Add a subcommand to the workflow CLI and local repository state independent of any host. OpenSpec selection and completion keep their existing authority.
