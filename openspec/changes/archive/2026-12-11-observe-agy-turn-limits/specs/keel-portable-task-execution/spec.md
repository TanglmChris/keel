## ADDED Requirements

### Requirement: Observe a typed AGY turn limit for an explicit attempt

Keel SHALL preserve the original explicit AGY attempt when its owned ACP prompt returns `max_tokens` or `max_turn_requests`. The portable query SHALL report acknowledged delivery, a resource-blocked execution and an unavailable result without starting input.

#### Scenario: An explicit prompt reaches a native turn limit

- **WHEN** its original ACP prompt returns a supported turn limit without a permission denial
- **THEN** the portable offline query reports `acknowledged` delivery, `blocked` execution with reason `resource-exhausted`, and no result text
- **AND THEN** another delivery using the same record confirms the previous acknowledgement without another prompt or a receipt rewrite

#### Scenario: Other observations retain their earlier meaning

- **WHEN** the prompt finishes normally, a permission request is blocked, or the reply does not prove a supported resource limit
- **THEN** the original success, permission, or uncertainty path applies
- **AND THEN** an ordinary AGY delivery does not gain a workflow result or a new retry path
