## Why

Keel #544 and Kaiwu #601 need a versioned, independently verifiable Codex single-host contract for the E1 slice. The approved E1-4892114c handoff fixes the workflow boundaries. Keel 5.234.1 provides external attempt receipts and results through PR #585.

## What Changes

- Advertise the verified native version, registered role and available capabilities.
- Bind opt-in delivery receipts to the approved registration and the exact request. Reject mixed versions and report missing live evidence as unknown.
- Read the original observed turn without resuming it. Keep delivery, results and stop-write observation independent.
- Provide a neutral native fixture covering an old child writer and a deployment-frozen front door.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: Codex single-host workflow version, request binding and independent read evidence.

## Impact

The existing CLI and records remain readable. Deployment controls the socket and writing processes, and Kaiwu owns the product graph, admission generations and signoff. Cross-host recovery remains in #544. The handoff permits an isolated implementation and candidate evidence.
