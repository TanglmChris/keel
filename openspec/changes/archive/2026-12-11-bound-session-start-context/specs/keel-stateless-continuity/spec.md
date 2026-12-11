## MODIFIED Requirements

### Requirement: Context warns when work exists only on this machine

By default, `keel context` MUST add one warning, read from local refs without touching the network, when the repository holds a local-only branch, a worktree with uncommitted or unpushed work, or a stash, as `keel sync status` defines them. It MUST give the count of each kind and name `keel sync status`, MUST add nothing when there is none or when the repository has no remote, and MUST change neither `status`, the selection nor `nextAction`. The SessionStart projection MUST defer this repository-wide scan. The existing current-worktree uncommitted-paths warning is unchanged.

#### Scenario: A stash and a local-only branch are warned about

- **WHEN** the repository has one stash entry and one branch with no remote counterpart, and `keel context` runs normally
- **THEN** a warning counts one local-only branch and one stash and names `keel sync status`, and the JSON `status` and `nextAction` equal those of the same repository without them

#### Scenario: A clean repository or one with no remote adds nothing

- **WHEN** nothing is local-only, or the repository has no remote
- **THEN** `keel context` prints no sync warning

#### Scenario: Startup defers local-only inventory without changing selection

- **WHEN** the SessionStart projection requests context from a checkout with local-only work
- **THEN** Core keeps the same task context and leaves the repository-wide count to the explicit commands
