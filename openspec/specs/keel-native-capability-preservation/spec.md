# Keel native capability preservation

## Purpose

Preserve host-native choices while keeping verification, authority and evidence explicit.

## Requirements

### Requirement: Measure instructions by execution path

Keel MUST separate resident, required on activation, conditional and upstream instructions by source and phase for both its own repository and installed consumers.

#### Scenario: A shorter file moves work elsewhere
- **WHEN** a comparison moves text from a resident file to a resource required on every startup
- **THEN** both startup totals include the text and the report discloses the extra read
- **AND** optional files, installed copies and observed repeated reads are distinguished from required unique inputs

#### Scenario: A comparison lacks inputs
- **WHEN** a required source, pinned baseline or entry path is unavailable
- **THEN** the comparison identifies the missing input and cannot claim a saving

### Requirement: Keep obligations reachable before action

Keel MUST preserve every normative obligation and its trigger while reducing startup reading in the maintainer repository. A rule required at startup MUST remain resident. Other rules MUST be reachable before the decision they govern, including without a plugin.

#### Scenario: An ordinary session starts
- **WHEN** the agent enters Lite work or a selected Full task
- **THEN** it can report context and version, select the correct route and find binding scope, authorization and stop rules before acting
- **AND** it need not read unrelated release, unattended or evidence-format instructions on Lite startup

#### Scenario: A rule is lost or delivered late
- **WHEN** a candidate drops an obligation, breaks its reference, hides a criterion in optional guidance or reveals it only after the affected action
- **THEN** verification fails even when the document is smaller

### Requirement: Preserve discretion inside the contract

Keel MUST leave native exploration, transient planning, tool choice, delegation, concurrency, context management and diagnosis to the host and model within applicable task, verification and authorization boundaries.

#### Scenario: Routine diagnosis advances
- **WHEN** evidence can be collected by reading an additional permitted file or inspecting local help without changing an agreed check or hitting a stop
- **THEN** the agent can proceed without a new decision, checklist, helper brief or forced tool call

#### Scenario: A decision changes the contract
- **WHEN** the proposed recovery changes Touch, a mandated check, acceptance, authority or product semantics, or encounters an explicit stop
- **THEN** the existing stop and reauthorization rules apply even if a delegated worker proposes the recovery

#### Scenario: A host lacks a tool
- **WHEN** a host omits a planner or requires an explicit delegation request
- **THEN** Keel neither emulates nor forces that tool and does not make completion depend on its use

### Requirement: Keep portable skills focused

Keel MUST keep each affected skill's decision criteria accessible at all supported tiers, preserve native discovery and apply conditional guidance only at its relevant stage.

#### Scenario: A task moves from verification to review
- **WHEN** an executor follows a selected strategy, diagnoses a failure and reviews the result
- **THEN** the same required checks, evidence, stop decisions and review dispositions apply across source and installed skills
- **AND** unrelated examples are optional and no new criterion is placed solely in skippable guidance

### Requirement: Compare behavior under matched conditions

Keel MUST distinguish static checks, synthetic evaluation fixtures and observed model outcomes. Claims about retained or improved performance require comparable measured tasks.

#### Scenario: Matched evaluation
- **WHEN** the same task runs under native, upstream OpenSpec, current Keel and candidate Keel conditions
- **THEN** outcomes, interventions, recovery, scope violations, timing and cost are reported per model and host with raw denominators and tool availability
- **AND** a tool count alone cannot establish improvement or regression

#### Scenario: Missing or adverse evidence
- **WHEN** a model is unavailable, a run is incomplete, conditions differ or a candidate crosses a protected boundary
- **THEN** missing or incomparable outcomes remain explicit, violations are individually visible and no aggregate can turn them into a pass
