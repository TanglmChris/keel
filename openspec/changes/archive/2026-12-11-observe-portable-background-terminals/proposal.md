## Why

[Keel #544's post-release probe](https://github.com/TanglmChris/keel/issues/544#issuecomment-7619066674) observed a completed Codex turn with an available final result and an old tool that could still write. The observation is currently visible only through the Codex-specific status command. A portable caller needs the positive evidence of background work when deciding if its next tick should wait.

## What Changes

- Extend the portable result command with an opt-in native background-terminal observation.
- Keep the execution and final result independent from that observation.
- Bound the read and preserve unknown when the adapter or evidence is unavailable.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: One read-only query may expose the original owner's thread-level background activity.

## Impact

The portable result gains an optional flag. Existing default output, delivery behavior, and write authority retain their current contracts.
