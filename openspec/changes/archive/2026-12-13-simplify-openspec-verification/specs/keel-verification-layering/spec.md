## ADDED Requirements

### Requirement: Keep routine implementation guidance proportional

Keel MUST provide a compact authoring example and preserve native OpenSpec artifact order, tracking and mandatory reads. Ordinary behavior work MUST be executable without a mandatory test-first skill or generic debugging checklist. Semantic review stays mandatory.

#### Scenario: Routine activation
- **WHEN** an ordinary behavior task has a clear contract
- **THEN** the agent can proceed from the contract, record the observed outcome once and review it without a required TDD tutorial, planner, delegation or tool quota
- **AND** optional guidance is available when needed and required specialist guidance stays accessible

#### Scenario: Context changes between checks
- **WHEN** the agent continues within one apply session
- **THEN** Keel adds no unconditional reload of unchanged artifacts beyond upstream obligations
- **AND** the agent refreshes progress after completion, rechecks affected sources when changed and stops on contract drift

#### Scenario: False confidence
- **WHEN** the only proof is compilation, an internal shape or an assertion unrelated to the requirement
- **THEN** semantic Review refuses completion even if every mechanical slot is filled
