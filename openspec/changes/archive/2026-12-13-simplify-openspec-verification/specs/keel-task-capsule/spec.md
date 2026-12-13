## ADDED Requirements

### Requirement: Explicit behavior strategy preserves observable proof

The shared compiler MUST support the explicit strategy `behavior` with unique contiguous M<n> checks. Each check requires its concrete public-interface outcome, plus any declared measurement or detection evidence. The strategy MUST NOT imply red-green fields, supply a missing strategy, satisfy a mandatory red-green sibling, or weaken existing review and scope requirements.

#### Scenario: A single outcome suffices
- **WHEN** a behavior task with one check is recorded
- **THEN** the check gets one bare result slot without red or green slots
- **AND** pending results or missing Review block completion while concrete results with passing Review can complete

#### Scenario: Invalid combinations fail
- **WHEN** strategy is missing, a behavior check declares Fails with, or behavior is substituted for an equivalence task's required red-green sibling
- **THEN** the applicable gate refuses the input and names the cause

#### Scenario: Existing contracts remain stable
- **WHEN** a previously valid contract is compiled unchanged
- **THEN** its resolved authority, evidence obligations and fingerprint remain unchanged
- **AND** editing a live strategy after recording still triggers drift
