## Why

An AGY prompt can return a known outcome before session cleanup completes. A controller exit during cleanup currently loses the known outcome and preserves only the pending attempt.

## What Changes

Save the native outcome and matching final result before starting session cleanup. Keep cleanup, role serialization and submission uncertainty in their existing boundaries.

## Capabilities

### Modified Capabilities

- `keel-agy-managed-roles`: Make the confirmed prompt outcome available during session cleanup.
