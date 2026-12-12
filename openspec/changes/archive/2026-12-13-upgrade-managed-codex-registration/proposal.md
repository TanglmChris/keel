## Why

An existing managed Codex role cannot use the single-host workflow contract through fresh registration or endpoint migration alone (#624). Operators need an auditable path that keeps the original checkout, thread, effective policy, history and receipts.

## What Changes

- Inspect and explicitly approve an in-place upgrade on a verified quiescent native endpoint, including after completed migrations.
- Pin the existing endpoint generation. Support guarded withdrawal before further use and document deployment recovery.
- Publish an opt-in retirement prerelease with installed-package evidence.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution` — qualify an existing managed role through its own verified plan.

## Impact

Codex onboarding, E1 qualification, CLI help, isolated fixtures, both operator guides and prerelease stamps. No production cutover, automatic replays or new dependencies.
