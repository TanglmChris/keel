## Why

A workflow caller must distinguish a known terminal refusal or cancellation from a lost AGY response. Keel currently retains a pending claim for all three.

## What Changes

Preserve the native terminal evidence for an explicit workflow attempt and expose a failed execution with its known reason. The accepted original record remains readable and deduplicated. Missing or unrecognized native outcomes stay unknown.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: Report terminal AGY refusal and cancellation in a portable result.
