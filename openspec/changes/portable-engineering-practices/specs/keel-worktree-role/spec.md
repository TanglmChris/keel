## ADDED Requirements

### Requirement: Find candidate worktrees by project role
Keel SHALL support read-only role filtering through `keel worktrees --role <name>` and actual role checks through `keel role --expect <name>` within the selected Git common directory.

#### Scenario: A session opens in the wrong checkout
- **WHEN** the current checkout is unbound or bound to a different role
- **THEN** the expectation check exits nonzero with the actual binding and matching candidate paths, including an empty result if none exist
- **AND THEN** no checkout, session or binding is changed

#### Scenario: Several worktrees share a role
- **WHEN** the user filters by role from a subdirectory of a linked checkout
- **THEN** text and JSON identify all matching paths with current location and branch or detached status, mark unavailable candidates and exclude other repositories
- **AND THEN** an exact match succeeds without selecting any other checkout

### Requirement: Share project responsibilities without implicit authority
Keel SHALL allow explicit sharing of an existing role through `keel role --share <name>`. Shared identity SHALL provide the same project responsibilities to all sessions in that worktree. Standing role grants and managed delivery SHALL require their respective independent authority.

#### Scenario: Two sessions in a second checkout
- **WHEN** a second checkout shares an existing role twice and two fresh sessions query the role
- **THEN** both see the shared role, the initial unique binding is preserved and no session identity is saved

#### Scenario: A selector cannot confer a grant
- **WHEN** a shared checkout has no separate authorization and a role-limited push, branch cleanup or task ownership lookup is attempted with its role name, explicit selector or legacy override
- **THEN** CLI, guard and context do not inherit the other checkout's grant or take over its assigned task
- **AND THEN** existing read-only restrictions apply and the original checkout retains its authorized behavior

#### Scenario: A shared checkout attempts managed delivery
- **WHEN** an unregistered shared checkout requests a managed start, submission or original acknowledgement against another checkout's registered role
- **THEN** it cannot take over registration, submit work or claim the other checkout's acknowledgement
- **AND THEN** the registered checkout can still query its original attempt and repeat the same request without another turn

#### Scenario: A conflicting association is encountered
- **WHEN** two different roles race to bind one checkout or a shared association conflicts with prior metadata
- **THEN** at most one binding succeeds, conflicts are reported, and no original authority or stored receipt is overwritten
