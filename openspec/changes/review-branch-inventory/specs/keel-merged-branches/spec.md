## ADDED Requirements

### Requirement: Discover branches without a role registry
Keel SHALL answer role-scoped queries with no owned branches when no bindings exist and MUST NOT create the registry.

#### Scenario: No bindings exist
- **WHEN** a named role is queried in a fresh Git checkout
- **THEN** no exception or writes occur and the result contains no owned branches

### Requirement: Review repository branches independently of pruning
Keel SHALL expose a read-only inventory identifying each local and cached origin tip, ownership, integration target, checkout state, preservation reasons and next step. A successful change close SHALL remind the caller to review remaining work.

#### Scenario: Mixed ownership and checkout state
- **WHEN** a project has equal tips, a merged checkout, an integrated patch with a distinct commit, a keep pattern and dirty work
- **THEN** inventory distinguishes these conditions without fetching, altering refs, or authorizing deletion

### Requirement: Protect open reviews and changed tips
Network pruning MUST verify open PR heads and bases via gh before deleting any branch. Each deletion SHALL require retained eligibility and the same tip observed before fetch. Local filesystem remotes require no hosting service.

#### Scenario: Verification fails or branches change
- **WHEN** an open PR references a branch, a reference changes after review or the PR lookup fails
- **THEN** affected branches remain, and failure to verify PRs prevents all deletion
