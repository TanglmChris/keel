## ADDED Requirements

### Requirement: Show project context without choosing work
Keel SHALL expose actual worktree identity, available method references and local note discovery through the existing context output and supported startup projections. It MUST keep task selection, reasons, authority and next action independent of advisory content.

#### Scenario: The user changes worktrees
- **WHEN** context is requested again in a different checkout
- **THEN** the reported path, branch or detached state, role and method reference come from that checkout even if the session started elsewhere
- **AND THEN** the output distinguishes a conflicting process role from the current binding

#### Scenario: Several changes or no changes exist
- **WHEN** context is ambiguous or idle and local notes are present
- **THEN** the count and read command are shown without injecting note bodies or choosing an owner

#### Scenario: An existing task has authority
- **WHEN** context is ready or blocked by an explicit pointer, a contract drift or a task boundary
- **THEN** notes and guides leave that outcome intact and cannot grant permission

#### Scenario: Ordinary checkout
- **WHEN** a repository has no roles, method index or notes
- **THEN** startup requires no role setup, no extra host call and no persisted session state
