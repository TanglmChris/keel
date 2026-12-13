## MODIFIED Requirements

### Requirement: Verification strategy is selected during task authoring

Before execution the author MUST explicitly select the least-cost strategy sufficient to falsify Acceptance. The executor MAY choose test order for ordinary new features under `behavior`. User, domain and task-specific obligations take precedence regardless of model or tier. Any justified departure from required test-first practice MUST be recorded and authorized.

#### Scenario: Ordinary new public behavior
- **WHEN** adding a routine feature with independently observable acceptance and no stricter requirement
- **THEN** the author may choose behavior or vertical-tdd and name the public check and observable outcome
- **AND** behavior permits implementation and tests in either order

#### Scenario: New deterministic behavior uses vertical TDD
- **WHEN** a task adds independently testable deterministic behavior and vertical-tdd is selected or required
- **THEN** the executor takes one public behavior check red then green at a time and records both results

#### Scenario: Bug uses regression-first
- **WHEN** repairing an observable defect
- **THEN** reproduce the defect through the public interface and prove the fix with the same check under regression-first

#### Scenario: Special obligations survive
- **WHEN** work involves hardware, safety, permissions, equivalence, a mandatory sequence or other expressly constrained verification
- **THEN** authoring and Review preserve all applicable domain checks and stop on attempted substitution with behavior

#### Scenario: Alternative evidence is justified
- **WHEN** strict red-green would add no meaningful proof for documentation, diagnosis, configuration, generated snapshots or an expensive interactive surface
- **THEN** choose the applicable characterization, rendered-behavior, snapshot-characterization or evidence-first strategy
- **AND** retain required reasons and observable proof, with no downgrade to build success
