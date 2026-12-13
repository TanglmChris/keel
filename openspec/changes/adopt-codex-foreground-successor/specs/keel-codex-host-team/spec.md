## ADDED Requirements

### Requirement: A verified explicit Codex foreground successor may adopt an idle role

Keel MUST independently verify the named successor's exact thread, worktree, endpoint, current account, idle state and policy. Adoption requires an explicit confirmation of the previewed role and generation, and must preserve original history and role policy. The existing reset behavior must remain available for self-owned roles. A clear event alone cannot authorize transfer.

#### Scenario: Confirmed adoption activates only the specified idle thread
- **WHEN** the owner confirms a verified preview and both source and target still qualify under the registration locks
- **THEN** the target becomes the unique active generation without changing its settings or thread contents
- **AND THEN** previous receipts remain queryable by their original attempt IDs

#### Scenario: Policy or identity changes before confirmation
- **WHEN** either thread, account, endpoint, generation, idle state, policy or preview evidence changes
- **THEN** adoption fails and the original registration stays in force

#### Scenario: The dispatcher must name the active generation
- **WHEN** delivery to an adopted role omits the expected generation or names an old one
- **THEN** it is refused before starting a native turn
- **AND THEN** an authorized request naming the current generation can proceed through the original delivery checks

#### Scenario: Doctor verifies the active identity without loading it
- **WHEN** an operator compares the expected thread and generation against the registration
- **THEN** doctor reports each match and the current registered values without activation
