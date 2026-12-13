## Why

#623 reports that an empty role-specific cleanup list obscures other work. A real repository had 22 worktrees, 57 local branches and no role registry. Querying a named role raised ENOENT.

## What Changes

- Treat missing role inventory as empty for a read-only lookup.
- Offer a repository-wide review of branch tips, ownership, checkout state and reasons to keep work.
- Remind the operator after successful delivery, without changing refs or inferring permission.

- Verify open pull requests before network cleanup and compare each planned tip again before deletion.

## Capabilities

### Modified Capabilities

- `keel-merged-branches` — make discovery independent of a specific role.

## Impact

Local CLI and isolated Git fixtures. Existing role authority, keep patterns, audit and restoration remain mandatory.
