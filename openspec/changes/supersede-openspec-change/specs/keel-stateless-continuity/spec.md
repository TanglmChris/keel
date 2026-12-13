## ADDED Requirements

### Requirement: An owner may explicitly supersede a repo-local OpenSpec change

Keel MUST support a confirmed terminal disposition for a replaced change. Capture approved scope, authority, evidence summary, replacement and original artifact fingerprint. Preserve each original task, finding and evidence artifact. Supersession MUST NOT imply task acceptance or synchronize proposed specs.

#### Scenario: A partially verified change is replaced
- **WHEN** the owner confirms an unchanged preview and the change is clear of active guards and dependent tasks
- **THEN** its original artifacts move to a superseded archive with the replacement decision and unfinished task IDs
- **AND THEN** formal specs remain unchanged and ordinary guarded archive still requires successful completion

#### Scenario: A protected or divergent checkout is detected
- **WHEN** a linked checkout guards the change, depends on its active path, or holds divergent change artifacts
- **THEN** Keel refuses the move and reports the affected checkout or dependency

#### Scenario: A linked checkout still carries the superseded artifacts
- **WHEN** Keel lists, selects, or starts work from a linked checkout after supersession
- **THEN** it reports the superseded disposition and keeps that older copy on disk without dispatching it

#### Scenario: A move is interrupted
- **WHEN** a confirmed transition stops while moving or recording evidence
- **THEN** the same decision can be retried using the exact snapshot
- **AND THEN** the pending change cannot be selected as executable
