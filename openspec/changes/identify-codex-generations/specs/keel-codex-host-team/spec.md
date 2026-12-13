## ADDED Requirements

### Requirement: Managed Codex creation labels distinguish native generations

Keel MUST name new native threads so the operator can distinguish previous generations. Include role, generation and UTC creation time. When an older creation path does not increment generation, use a short identifier. Runtime routing and security MUST continue to rely on verified thread and role evidence.

#### Scenario: Two successors are created within the same minute
- **WHEN** a role creates two consecutive ordered generations
- **THEN** the native display names distinguish the generations even when the displayed minute is equal

#### Scenario: A previously created thread is restored
- **WHEN** the host resumes, recovers or compacts a previously named thread
- **THEN** Keel retains the existing title and its creation time
