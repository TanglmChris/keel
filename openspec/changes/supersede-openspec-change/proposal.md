## Why

A discontinued OpenSpec change can have valid past evidence and unfinished work. #635 asks Keel to stop selecting it without counting it as accepted or merging its formal specifications.

## What Changes

- Introduce an explicit preview and confirmation for declaring a repo-local change superseded.
- Preserve the original artifacts and record authority, reason, replacement, evidence summary and outstanding tasks.
- Exclude a superseded change from future automatic and explicit work selection, including linked worktrees.

## Capabilities

### Modified Capabilities

- `keel-stateless-continuity` recognizes the auditable superseded terminal state.

## Impact

OpenSpec history, local Git worktree coordination, context, and selection gates. Ordinary guarded acceptance and archive continue to enforce their completion requirements.
