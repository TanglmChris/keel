# keel-codex-receiving Specification

## Purpose
Define non-consuming Codex lifecycle notices and bounded native-runtime acceptance evidence.

## Requirements

### Requirement: Codex runtime acceptance distinguishes discovery from execution

Keel MUST preserve reproducible evidence for consumer setup, the minimal Full-mode flow, native hook discovery, untrusted-hook behavior, and context delivery through Codex. Documentation MUST retain manual gates and guard boundaries where enforcement is unverified, identify runtime/plugin/CLI versions, and explain hook review and version reload. Native runtime tests MAY use a deterministic local model endpoint only as the system boundary; another agent MUST NOT own the Keel flow.

#### Scenario: Real host evidence is bounded
- **WHEN** a Codex native probe delivers a notice or projection
- **THEN** the record states versions, invocation, trust conditions, observed context and limits, and does not claim global enforcement

#### Scenario: Consumer flow is exercised
- **WHEN** a clean consumer executes proposal, task-start, behavior verification, Review, task-complete and change-close
- **THEN** the record distinguishes these explicit Keel commands from hooks actually executed by Codex
