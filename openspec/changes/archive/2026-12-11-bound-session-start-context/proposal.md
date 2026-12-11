## Why

Keel #600 shows that a large repository can exceed the SessionStart child's 8-second timeout and lose the task projection. The fallback also hides whether time expired, the command failed, or its response was empty.

## What Changes

- Project the same task and authority at SessionStart while deferring the repository-wide local-only inventory.
- Reserve time before the host's deadline using one budget for the CLI probes and projection.
- Explain timeouts, failures and empty responses separately, using the existing non-blocking host envelope.

## Capabilities

### Modified Capabilities

- `keel-native-runtime-projection`: define the startup projection work and CLI time budget.
- `keel-stateless-continuity`: preserve the default local-only diagnostic and defer its scan only in startup mode.

## Impact

The shared hook and Core context path change together. Existing command syntax, selection and standalone diagnostic behavior are preserved.
