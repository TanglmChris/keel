## Purpose

Define how Keel tells a role which of its task branches are merged into a trunk and no longer used: the trunks and kept branches a repository declares, the read-only listing with each branch's sha, deletion only under the `delete-branch:merged` standing authorization with a record that restores each branch, and the pointers at the shift check, resume, and doctor that never delete.

## Requirements

### Requirement: Keel lists a role's merged task branches

`keel branches` MUST list local and remote qualifying branches for the role with each SHA and containing trunk, without deleting or fetching. A branch qualifies only if it is not a trunk, is unchecked out, appears in the bound worktree's HEAD checkout reflog, and matches no `branches: keep:` glob. Its tip must be an ancestor of a remote-tracking trunk, meaning the remote default branch or one declared by `branches: trunk:`.

#### Scenario: Only merged, unused, owned, unkept branches are listed
- **WHEN** verify's worktree has checked out `done-a` (merged into `origin/main`), `done-b` (merged only into the declared trunk `integ`), `wip` (not merged), `kept` (merged, matching `keep: [kept]`), and `busy` (merged, checked out in another worktree), while rtl's worktree alone checked out `rtl-done` (merged), and each of them was pushed
- **THEN** `keel branches` for verify lists `done-a` and `done-b` on both the local and remote sides, each with its sha and trunk, lists none of the others, and changes no ref

### Requirement: Pruning deletes only under the standing authorization

`keel branches prune` MUST print the proposed deletions and required `authorize: delete-branch:merged`, exit 3 and delete nothing when undeclared. When authorized, it MUST fetch, recompute eligibility, and audit the time, role, side, branch and SHA in the Git common branch log before each local or remote deletion. Print its restore command. Report any failed deletion, continue with the others and exit 1.

#### Scenario: Without the declaration nothing is deleted
- **WHEN** `keel branches prune` runs for verify with no `delete-branch:merged`
- **THEN** it exits 3, names `delete-branch:merged`, lists `done-a`, and every branch still exists locally and on the remote

#### Scenario: With the declaration the merged branches go, with a record
- **WHEN** `keel branches prune` runs for verify with `delete-branch:merged` declared
- **THEN** `done-a` and `done-b` are gone locally and on the remote, every other branch remains, the store's record holds one line per deletion with the branch's sha, and the printed restore command recreates `done-a` at that sha

### Requirement: Doctor reports merged branches

`keel --doctor` MUST report the count per role and point to `keel branches` when merged branches qualify. Gates MUST NOT list or delete branches.

#### Scenario: Doctor reports qualifying branches
- **WHEN** verify has two qualifying branches and runs `keel --doctor`
- **THEN** it names the role and points to `keel branches` without changing a ref
