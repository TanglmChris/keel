## Why

An upper workflow must choose a harness command to inspect an explicit attempt. Codex also exposes resource exhaustion through a separate native inspection. #544 asks for a single consumer that can distinguish delivery, execution and result evidence by attempt ID.

## What Changes

- Introduce a read-only workflow result command using the repository, role and original attempt ID.
- Project compatible existing Codex and AGY evidence into separate delivery, execution and result fields. Report conflicts and gaps without replay.
- Keep native commands and business acceptance separate. Dispatch, tick handover and protected-writer recovery remain tracked in #544.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `keel-portable-task-execution` — common explicit attempt result query.

## Impact

One CLI entry point and a projection over existing managed registrations and native or durable evidence. No new registration, policy or claim format.
