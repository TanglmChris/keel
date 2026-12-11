## ADDED Requirements

### Requirement: Observe native approval waits through the portable result interface

`keel workflow result --observe` SHALL report `approval` alongside independent delivery, execution and result evidence. The Codex adapter SHALL use the existing native thread read and verified original turn, with no new native operation. An active native approval flag applies only when the exact original attempt is still in progress. An unsupported, historical, incomplete, or unowned observation SHALL remain `unknown`. Default queries SHALL omit the field.

#### Scenario: An original Codex attempt is awaiting approval

- **WHEN** the verified original Codex turn remains in progress and its active thread reports `waitingOnApproval`
- **THEN** the opt-in query reports `approval: waiting` alongside the existing running execution and pending result

#### Scenario: The host reports other activity or lacks attributable evidence

- **WHEN** the verified original turn is in progress and the active thread lists flags without `waitingOnApproval`
- **THEN** the opt-in query reports `approval: none-observed`
- **WHEN** active flags are missing, the original turn is historical, or the evidence or ownership is unavailable
- **THEN** the opt-in query reports `approval: unknown` without altering independently verified results

#### Scenario: Observing never decides the approval

- **WHEN** a caller reads live approval evidence
- **THEN** the query starts no turn, replies to no native request, modifies no claim, and grants no writer authority
