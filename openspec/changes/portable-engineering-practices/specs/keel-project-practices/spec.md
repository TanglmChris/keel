## ADDED Requirements

### Requirement: Discover project methods on demand
Keel SHALL resolve the actual worktree's optional `keel/roles/<role>.md` index for its role. The index SHALL be usable as ordinary project documentation referencing existing responsibilities, boundaries, practices, skills, scripts and acceptance.

#### Scenario: A role has a guide
- **WHEN** sessions on two different supported targets enter the same worktree
- **THEN** both can locate the same project guide and verification entry without automatic invocation or installation

#### Scenario: A project lacks an index or has an invalid entry
- **WHEN** an index is absent, a directory, unreadable or resolves outside the checkout
- **THEN** absence requires no setup, invalid entries are identified without exposing their contents and the task decision and permissions stay intact

### Requirement: Preserve project verification across hosts
A project following Keel guidance MUST retain independently usable sources, methods and verification. Evaluation SHALL compare the same baseline, task, allowed changes and acceptance across targets and record which behavior was actually verified.

#### Scenario: An existing project is used without the adapter
- **WHEN** its documented project check runs against a fixed known failure and a corrected candidate with Keel absent from the execution path
- **THEN** the same defect is caught and the corrected artifact meets the same acceptance criteria as with the adapter

#### Scenario: Projection is the only evidence
- **WHEN** only target projection fixtures have passed
- **THEN** the report identifies projection evidence separately and leaves unverified native capabilities manual
