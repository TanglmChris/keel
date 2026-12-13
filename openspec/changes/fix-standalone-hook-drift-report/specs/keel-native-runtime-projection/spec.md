## ADDED Requirements

### Requirement: Independent Codex hooks are excluded from plugin version comparison

On startup and compact, SessionStart MUST exclude the independent hook release from CLI and protocol version comparisons. It MUST continue to distinguish an unreadable plugin manifest and MUST base plugin evidence on the executing script's manifest.

#### Scenario: A lagging protocol is diagnosed under independent hooks
- **WHEN** the independent hook starts or resumes after compact and the CLI is newer than the worktree protocol
- **THEN** both output channels name the differing versions and the worktree refresh command
- **AND THEN** neither channel reports the plugin as undiscovered or advises installing a plugin update

#### Scenario: The standalone version has no effect on an aligned runtime
- **WHEN** the independent hook has a version distinct from an aligned CLI and worktree protocol
- **THEN** neither channel reports a version disagreement

#### Scenario: An unavailable manifest stays distinguishable
- **WHEN** CLI and protocol disagree and the executing script cannot find its manifest
- **THEN** the report identifies the plugin version as undiscovered
