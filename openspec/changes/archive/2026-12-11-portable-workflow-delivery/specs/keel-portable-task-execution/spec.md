## ADDED Requirements

### Requirement: Submit one explicit workflow attempt through its registered adapter

`keel workflow deliver --role <role> --record <attempt-id> --text <prompt> --json` SHALL choose
the unique managed adapter for the requested role and worktree, invoke its explicit-result path,
and return the original role, record and submission state. Delivery SHALL use that adapter's
existing ownership, policy, and claim checks.

#### Scenario: Registered adapters accept the same command
- **WHEN** the same caller submits a new explicit attempt to a managed Codex or AGY role
- **THEN** the chosen adapter submits at most one original execution and the portable response reports acknowledgement
- **AND THEN** the original ID resolves through the portable result command
- **AND THEN** a repeated request preserves the recorded attempt and starts no additional execution

#### Scenario: Waiting and uncertain delivery remain distinguishable
- **WHEN** the adapter reports a busy role, permission blockage, or cannot verify submission
- **THEN** the response reports waiting, blocked, or unknown as appropriate
- **AND THEN** a malformed or uncertain claim refuses replay and keeps its original bytes

#### Scenario: The caller cannot select another adapter or enroll a previous plain attempt
- **WHEN** the role has conflicting registrations, the attempt belongs to ordinary delivery, or a prior qualified attempt requires its contract
- **THEN** the request starts no execution and supplies no replacement configuration
