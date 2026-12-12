## ADDED Requirements

### Requirement: Live Codex skill access
Keel SHALL expose current portable skills to the existing Codex session through a new CLI call between completed operations. Reading SHALL leave the host thread, role, hook approval and task state intact.

#### Scenario: Use updated instructions on the same thread
- **WHEN** an operator upgrades the CLI and skills between turns of a migrated installation
- **THEN** `keel codex skill` lists the current release and `keel codex skill <name>` reads that release's instructions without using old plugin paths
- **AND** an unavailable name fails explicitly without executing anything or falling back to stale instructions
