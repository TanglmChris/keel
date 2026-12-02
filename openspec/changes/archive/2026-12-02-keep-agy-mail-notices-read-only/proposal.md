## Why

AGY's mailbox hook updates chat presence through the compatibility provider. The existing test can miss the write when setup and the hook run in the same second.

## What Changes

- Have AGY request notice rendering without repository writes.
- Verify both AGY lifecycle events against a deliberately old presence record.

## Capabilities

### Modified Capabilities

- `keel-native-plugin-package`: Preserve presence as well as unread state while rendering AGY mailbox notices.

## Impact

AGY's provider request, the shared notice implementation and the AGY regression scenario. Other host adapters continue with their existing hook behavior.
