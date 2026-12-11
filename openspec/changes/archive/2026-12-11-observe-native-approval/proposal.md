## Why

Portable workflow callers handling [Keel #544](https://github.com/TanglmChris/keel/issues/544) need to distinguish an original attempt waiting on the host's approval from other active work. A private Codex 0.177.1 host reports its native approval flag through the same thread read the portable query already uses.

## What Changes

- Report native approval waits through the existing opt-in portable result query.
- Keep approval evidence independent of delivery, execution, results, and background terminals.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: Observe approval waits on the verified original attempt.

## Impact

The opt-in result adds one field. Default output, request count, and execution authority stay unchanged.
