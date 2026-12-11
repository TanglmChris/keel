## MODIFIED Requirements

### Requirement: One read-only command lists every worktree's state

`keel worktrees` MUST list every worktree's path, branch/detached state, short HEAD, upstream and ahead/behind, last commit subject/time, uncommitted path count, chat role/presence, and `#<n>` references in commits absent from the default branch. It MUST name that branch, label ahead/behind as of last fetch, and list missing directories as missing. `--json` MUST carry the same data. It MUST NOT fetch or write to the repository or chat store.

#### Scenario: Two worktrees are listed with their state
- **WHEN** a repository has worktrees `a` with role `pm` on branch `feature` one commit ahead of its upstream with a commit mentioning `#12`, and `b` on a detached head with one uncommitted file and no role
- **THEN** `keel worktrees --json` lists both, `a` with branch `feature`, ahead 1, issues `[12]`, role `pm` and its presence, and `b` with no branch, dirty 1, and no role
- **AND THEN** the text output names the default branch and says the counts are as of the last fetch, and the chat store's files are unchanged

#### Scenario: A missing worktree is listed as missing
- **WHEN** a worktree's directory was deleted without `git worktree remove`
- **THEN** `keel worktrees` lists it as missing and still lists the others
