## ADDED Requirements

### Requirement: Recover the original correlated Codex submission from read-only history

For a new explicit unqualified attempt on the verified Codex adapter, Keel SHALL retain a unique native message identifier and the exact input digest before sending. A pending attempt SHALL be resolved only when bounded read-only native history and current ownership establish the matching original starting user message in one exact turn. Missing, conflicting, stale or unsupported evidence SHALL keep the original claim uncertain and SHALL NOT authorize another input.

#### Scenario: The native host accepted an input but Keel lost the reply

- **WHEN** the original owned thread retains exactly one turn starting with the recorded client message identifier and matching input
- **THEN** the result command observes that exact original execution without modifying the pending record
- **AND THEN** an identical explicit delivery repeat may record the original acknowledgement so that a later offline repeat can confirm it
- **AND THEN** none of those operations sends another turn or resumes the thread

#### Scenario: A historical message cannot establish ownership of an execution

- **WHEN** two turns match the identifier, the input is different, the identifier is missing or appears only after the first item, or ownership or a complete bounded observation is unavailable
- **THEN** the original claim stays pending and no replacement input or turn is issued

#### Scenario: Older and qualified claims keep their existing admission

- **WHEN** the pending claim predates the correlation, belongs to an unverified native version, or requires the qualified workflow contract
- **THEN** the original adapter rules apply and the new observation does not rewrite the pending claim
