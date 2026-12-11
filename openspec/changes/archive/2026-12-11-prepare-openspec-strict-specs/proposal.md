## Why

[Keel #589](https://github.com/TanglmChris/keel/issues/589) tracks an OpenSpec dependency update. OpenSpec 2.3.0 treats existing requirement length warnings as validation failures under strict checking. Reduce that upgrade work while a compatible npm dependency graph is prepared.

## What Changes

Condense five existing requirement bodies to fit the strict validator. Preserve their obligations, titles and all existing scenario text.

## Capabilities

### Modified Capabilities

- `keel-cli-output-contract`: Shorten the complete-output requirement.
- `keel-decision-precedent`: Shorten the materiality and declaration requirement.
- `keel-owner-language`: Shorten the session and turn language requirement.
- `keel-release-artifact`: Shorten the tracked-files and packaging exclusions requirement.
- `keel-worktree-overview`: Shorten the read-only inventory requirement.

## Impact

Only the wording of these specifications changes. The package dependency graph, CLI behavior, and strict checks continue to use their current versions and settings.
