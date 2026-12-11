## ADDED Requirements

### Requirement: SessionStart prioritizes context within a shared CLI budget

The shared SessionStart hook MUST invoke Core in startup projection mode. Core MUST use its normal ownership, task selection and next-action logic in this mode. The repository-wide local-only inventory MUST be deferred. The hook MUST share its startup subprocess budget between its version, context and optional PATH probes. Its default budget MUST fit below the default host timeout.

#### Scenario: A large repository has unrelated local work

- **WHEN** the SessionStart hook projects a checkout in a repository with multiple linked worktrees and local-only work
- **THEN** the task status, selection and next action match the explicit context command
- **AND THEN** the hook does not run the separate repository-wide local-only inventory

#### Scenario: A version probe uses part of the context budget

- **WHEN** the version probe succeeds but the context command cannot finish in the remaining startup time
- **THEN** the hook reports a timeout and the manual continuation command using the ordinary non-blocking envelope

#### Scenario: The context command fails or returns no output

- **WHEN** the context command exits unsuccessfully or succeeds with an empty output
- **THEN** the hook distinguishes process failure from empty output without returning arbitrary subprocess output
