## Why

After migration Codex 0.177.3 returned two hooks by cwd and none for the live thread. The owner requested a native refresh during updates.

## What Changes

- Compare live hooks after a successful skills update and support a separate check after manual migration.
- Reload only on confirmed drift. Leave trust to the operator.

## Capabilities

### Modified Capabilities

- keel-native-plugin-package: restore discovery on a live thread.

## Impact

Codex shared daemon, CLI, update guidance and private integration tests.
