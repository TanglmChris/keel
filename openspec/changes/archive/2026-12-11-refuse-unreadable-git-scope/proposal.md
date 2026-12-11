## Why

The scope gate substitutes an empty dirty set when Git cannot report its worktree status. Issue #584 demonstrates that a task can then start or complete without the scope evidence it would require on the same readable worktree.

## What Changes

- Refuse a guarded task start when Git scope evidence fails, preserving the manifest and task anchor.
- Report an explicit scope failure at completion when the selected comparison requires worktree status.
- Preserve ordinary clean and dirty comparisons, and keep scope attribution unrecorded when Git does not apply.

## Capabilities

### Modified Capabilities

- `keel-core-gates` reports unavailable Git scope explicitly.

## Impact

Guard creation and task completion report a blocked comparison. Existing authorization, scope rules, and evidence formats remain compatible.
