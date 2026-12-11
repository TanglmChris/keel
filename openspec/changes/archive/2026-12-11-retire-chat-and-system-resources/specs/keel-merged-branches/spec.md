## ADDED Requirements

### Requirement: Doctor reports merged branches

`keel --doctor` MUST report the count per role and point to `keel branches` when merged branches qualify. Gates MUST NOT list or delete branches.

#### Scenario: Doctor reports qualifying branches
- **WHEN** verify has two qualifying branches and runs `keel --doctor`
- **THEN** it names the role and points to `keel branches` without changing a ref
## MODIFIED Requirements

### Requirement: Pruning deletes only under the standing authorization

`keel branches prune` MUST delete nothing and exit 3 unless `authorize:` declares `delete-branch:merged`, and it MUST then print what it would delete and name that declaration. With the declaration, it MUST fetch the remote, recompute the list, and for each qualifying branch:

- record the time, role, side, branch, and sha in the Git common branch audit log before deleting it;
- delete it, locally or on the remote;
- print the command that restores it.

A failed deletion MUST be reported without stopping the others, and the command MUST then exit 1.

#### Scenario: Without the declaration nothing is deleted
- **WHEN** `keel branches prune` runs for verify with no `delete-branch:merged`
- **THEN** it exits 3, names `delete-branch:merged`, lists `done-a`, and every branch still exists locally and on the remote

#### Scenario: With the declaration the merged branches go, with a record
- **WHEN** `keel branches prune` runs for verify with `delete-branch:merged` declared
- **THEN** `done-a` and `done-b` are gone locally and on the remote, every other branch remains, the store's record holds one line per deletion with the branch's sha, and the printed restore command recreates `done-a` at that sha

## REMOVED Requirements

### Requirement: Merged branches are pointed out, never deleted, elsewhere

**Reason**: Its replacement specifies the retained behavior of the retired workflow.
