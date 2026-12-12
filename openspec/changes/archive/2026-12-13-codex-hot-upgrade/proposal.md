## Why

A running Codex session can retain skill paths from a previous release. Closing the thread loses the benefit of a routine update (#625).

## What Changes

- Expose version-matched portable skill text through each new CLI invocation.
- Ship the split hook bundle and the live reader together on main and npm.

## Capabilities

### New Capabilities

### Modified Capabilities

- keel-native-plugin-package: live access to versioned skill instructions.

## Impact

CLI, updater messages, docs, private Codex tests and release stamps. No automatic installation, session control, trust edits or production migration.
