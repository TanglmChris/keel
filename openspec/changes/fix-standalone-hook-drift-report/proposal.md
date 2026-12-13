## Why

The independent Codex hook intentionally sits outside runtime version comparison. When the worktree protocol lags, its diagnostic incorrectly reports an undiscovered plugin (#633).

## What Changes

- Distinguish the independent hook from an unreadable main-plugin manifest on startup and compaction.
- Preserve the protocol refresh remedy and the diagnostic for genuinely unavailable versions.

## Capabilities

### Modified Capabilities

- `keel-native-runtime-projection` distinguishes independent hooks from unreadable versions.

## Impact

Shared SessionStart script, independent Codex hook release manifest and isolated SessionStart validation.
