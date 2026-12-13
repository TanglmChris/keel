## ADDED Requirements

### Requirement: Inspect a role without activating its thread
The CLI SHALL check the exact registration, endpoint, native identity and outstanding work without restoring a session or writing to the registry.

#### Scenario: Doctor runs on a cold or busy role
- **WHEN** a thread is not loaded or has active work, pending receipts, a goal, queued input or background tasks
- **THEN** health indicates the blocker without resume or a replacement

### Requirement: Confirm a clean generation or retire a verified role
Only a verified self-owned idle role MAY change generation. Keel MUST bind confirmation to a fresh inspection, exclude delivery during rotation, preserve the approved endpoint and policy, and retain read-only access to original receipts after replacement and retirement.

#### Scenario: Confirmed change with prior deliveries
- **WHEN** an owner confirms an unchanged reset or retirement plan
- **THEN** one transition becomes effective, a new generation receives no old conversation, and old records remain attributable without replay

#### Scenario: Uncertain or unauthorized successor
- **WHEN** a transition is interrupted or a foreground registration requests replacement
- **THEN** no unverified successor can receive work and repeated operations cannot spawn a second replacement
