## MODIFIED Requirements

### Requirement: Under the lock declaration, task-start requires this device's lock and pushed work

With `sync: lock: true`, `task-start` MUST fail unless one `git ls-remote` shows the branch's lock at the sha this device last pushed, that commit is `held` by this device and unexpired by its own `Expires`, and the remote's sha for the branch equals HEAD or has HEAD as an ancestor in the local objects. It MUST NOT acquire, renew or push. `task-complete` MUST be unchanged.

#### Scenario: A task starts while the device holds the lock
- **WHEN** the lock is held by this device and unexpired and the branch is pushed
- **THEN** `task-start` passes and `ls-remote` ran once

#### Scenario: A task does not start without the lock
- **WHEN** another device took the lock, or this device's lease expired, or no lock exists
- **THEN** `task-start` fails naming the state and `keel lock acquire --branch <b>`, and nothing was pushed

#### Scenario: A task does not start over unpushed commits
- **WHEN** the device holds the lock and the branch has a commit the remote lacks
- **THEN** `task-start` fails naming the commit and `git push origin <branch>`

#### Scenario: A stale tracking ref does not satisfy the gate
- **WHEN** `origin/feat` locally equals HEAD but the remote's `feat` is a commit the local objects do not contain
- **THEN** `task-start` fails naming both shas and `git fetch`

#### Scenario: An unreachable remote fails by name
- **WHEN** the remote cannot be reached while the lock is declared
- **THEN** `task-start` and `change-close` fail with `cannot verify` and git's error

#### Scenario: task-complete is unchanged
- **WHEN** the lock is declared and the task's own changes are uncommitted
- **THEN** `task-complete` returns what it returns without the declaration and runs no `ls-remote`
