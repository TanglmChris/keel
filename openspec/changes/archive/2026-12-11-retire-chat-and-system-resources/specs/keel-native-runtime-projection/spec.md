## ADDED Requirements

### Requirement: The projection names the worktree role

`keel context` MUST carry a `role` field naming the repository role bound to the current worktree, or null. When the current worktree has no role while the repository binds a role to another worktree, `keel context` MUST warn, naming `keel role --set <name>`, and the SessionStart and compaction projection MUST carry that reminder; when a role is bound, the projection MUST name it. A repository that binds no role MUST get neither the line nor the warning. Keel MUST NOT compare against the host's session title, which it cannot observe.

#### Scenario: A bound role is named
- **WHEN** the worktree is bound to `verify` and the SessionStart hook runs
- **THEN** `keel context --json` carries `role: verify` and the projection names `verify`

#### Scenario: An unbound worktree among bound ones is reminded
- **WHEN** another worktree of the repository is bound to `rtl` and this one has no role
- **THEN** `keel context` warns naming `keel role --set` and the projection carries the reminder

#### Scenario: A repository without repository roles is unchanged
- **WHEN** no worktree of the repository has a repository role
- **THEN** `keel context` carries `role: null` and neither warning nor projection line appears

## REMOVED Requirements

### Requirement: The projection names the chat role a session speaks as

**Reason**: The updated requirement covers the retained behavior after retirement.
