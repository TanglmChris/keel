## ADDED Requirements

### Requirement: Refresh stale loaded hook inventory
Keel SHALL check the invoking Codex thread after a successful skills update and on explicit refresh, preserving native trust decisions.

#### Scenario: Existing thread lacks installed hooks
- **WHEN** the current thread differs from a complete independent Keel hook inventory for its working directory
- **THEN** Keel requests at most one native shared configuration reload with no edits and checks the thread again
- **AND** a matching thread, dry run or unavailable host causes no reload and any missing approval remains manual
