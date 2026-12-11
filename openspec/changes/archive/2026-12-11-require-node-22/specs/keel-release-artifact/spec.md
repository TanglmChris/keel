## ADDED Requirements

### Requirement: The CLI enforces the published Node support floor

The npm package SHALL declare Node 22.20.0 or newer and the CLI SHALL check
that declared floor before dispatching commands. The published guidance SHALL
state the same floor. Full CI SHALL exercise the complete suite on the floor,
including scenarios that use the runtime's built-in WebSocket.

#### Scenario: An older Node version invokes the public CLI
- **WHEN** a user runs a Keel command under an unsupported Node version
- **THEN** Keel exits unsuccessfully before command dispatch and reports both the minimum and actual version

#### Scenario: A supported Node version invokes the public CLI
- **WHEN** Node meets the stated requirement
- **THEN** Keel dispatches the requested command normally
