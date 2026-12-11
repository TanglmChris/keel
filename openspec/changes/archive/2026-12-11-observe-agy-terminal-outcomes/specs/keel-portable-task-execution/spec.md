## MODIFIED Requirements

### Requirement: Observe a typed AGY turn limit for an explicit attempt

Keel SHALL preserve the original explicit AGY attempt when its owned ACP prompt returns `max_tokens` or `max_turn_requests`. The portable query SHALL report acknowledged delivery, a resource-blocked execution and an unavailable result without starting input.

#### Scenario: An explicit prompt reaches a native turn limit

- **WHEN** its original ACP prompt returns a supported turn limit without a permission denial
- **THEN** the portable offline query reports `acknowledged` delivery, `blocked` execution with reason `resource-exhausted`, and no result text
- **AND THEN** another delivery using the same record confirms the previous acknowledgement without another prompt or a receipt rewrite

#### Scenario: Other observations retain their earlier meaning

- **WHEN** the prompt finishes normally, a permission request is blocked, or the reply fails to prove a recognized terminal outcome
- **THEN** the original success, permission, or uncertainty path applies
- **AND THEN** an ordinary AGY delivery does not gain a workflow result or a new retry path

## ADDED Requirements

### Requirement: Observe native AGY refusal or cancellation for the original attempt

Keel SHALL retain a confirmed `refusal` or `cancelled` outcome for the original explicit AGY workflow attempt. It SHALL report acknowledged delivery, a failed execution with reason `refused` or `interrupted` respectively, and an unavailable result. An unrecognized or absent native reply SHALL remain unknown.

#### Scenario: The native host explicitly stops the attempt before completion

- **WHEN** the original AGY prompt reports a refusal or cancellation
- **THEN** the query can report the saved outcome offline without returning partial text or dispatching a second prompt
- **AND THEN** repeating delivery with that record confirms the original acknowledgement
