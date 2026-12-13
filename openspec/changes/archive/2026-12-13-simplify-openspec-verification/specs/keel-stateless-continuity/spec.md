## ADDED Requirements

### Requirement: Offer recording for an unstarted compact task

For an unchecked, unanchored compact task with no Evidence block whose only gaps are mechanically derivable slots, context MUST use the same read-only planning logic as explicit recording to recommend a task start with --record. It MUST preserve selection, lock, authorization, override and drift rules.

#### Scenario: Author omits the entire record
- **WHEN** a valid selected compact task lacks only the record and start is otherwise available
- **THEN** text and JSON identify task-start and its exact --record command without writing
- **AND** following that command produces the same contract as an explicitly scaffolded task and leaves adjacent tasks unchanged

#### Scenario: Missing authority stays blocked
- **WHEN** a required field is absent, evidence is malformed, a conflicting anchor exists or authority is unresolved
- **THEN** no inferred start repairs that problem and no record is written

#### Scenario: Plain start remains strict
- **WHEN** task-start is invoked without --record on a task missing required evidence slots
- **THEN** it fails without writing and identifies the recording option
