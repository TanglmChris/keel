## ADDED Requirements

### Requirement: Explicit Codex adoption can preserve a registered restricted policy

When a native front-end role already has a verified recorded permission policy, Keel MUST verify that the supplied successor has the same effective policy. The comparison MUST include the approval policy, reviewer, sandbox, applicable permission profile and workspace roots. It MUST preserve the frozen deployment and explicit requalification requirements.

#### Scenario: A restricted registered source changes to an equivalent successor
- **WHEN** the owner confirms adoption of a specified idle same-account thread and both native policies match the original restrictive registration
- **THEN** Keel advances the role without overriding its approvals or writable roots
- **AND THEN** the old attempt remains readable and a new qualified delivery needs the new generation and new applicable qualification

#### Scenario: The specified successor has different effective permissions
- **WHEN** the successor's effective policy differs from the registered source
- **THEN** Keel refuses to advance the registration
