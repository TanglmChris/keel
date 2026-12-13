## ADDED Requirements

### Requirement: Distinguish project acceptance from an execution attempt
Keel SHALL guide mixed human sessions, native subagents and managed workflows to verify the original attempt and project evidence. It MUST preserve the existing machine result contract and keep business acceptance with the caller.

#### Scenario: A completed tick changes execution target
- **WHEN** the caller selects a new registered target after the original execution ends
- **THEN** the caller can verify the same project acceptance with a distinct attempt while the previous receipt remains independently queryable
- **AND THEN** auxiliary observations do not replace the formal attempt

#### Scenario: The original result is uncertain
- **WHEN** a quota limit, unavailable model, unreachable host or unknown outcome affects an attempt
- **THEN** the user can identify the role, record, known facts and evidence still needed from the result and guidance
- **AND THEN** no automatic replacement, resubmission or inference of completion occurs
