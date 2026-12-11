## Why

The cross-harness workflow in [#544](https://github.com/TanglmChris/keel/issues/544) can identify a known Codex resource block. The AGY adapter discards an ACP turn-limit response and leaves an explicit attempt pending, so its caller cannot distinguish that blocked attempt from a lost response.

## What Changes

- Preserve an original explicit AGY attempt when ACP reports a token or request limit.
- Expose the known resource block through the existing portable result command, including when the adapter is offline.
- Preserve deduplication and report no result from the stopped turn.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: Preserve typed AGY turn-limit observations for explicit attempts.

## Impact

The existing AGY workflow receipt and public result behavior gain a native outcome. Projects keep declaring their own recovery budget and verifying writer exit and in-flight effects.
