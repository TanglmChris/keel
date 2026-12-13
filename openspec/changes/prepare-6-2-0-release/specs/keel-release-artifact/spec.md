## ADDED Requirements

### Requirement: A candidate verifies installed managed role adoption

A candidate that first ships confirmed Codex adoption MUST verify the actual offline-installed package against the exact supported host in isolation. The result MUST distinguish published, installed-candidate and production adoption evidence.

#### Scenario: Maintainer reviews a role adoption release
- **WHEN** a version containing the managed-role adoption CLI is prepared for release
- **THEN** its draft identifies the exact version, package, native tests and remaining release decision
- **AND THEN** a verified qualified result remains readable across adoption while old generation and registration credentials cannot issue new work
