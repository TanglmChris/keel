## ADDED Requirements

### Requirement: Inspect and save local handoff decisions
Keel SHALL support explicit `keel note check` and `keel note save` from a worktree, including without OpenSpec tasks. A saved local note SHALL have an independent ID, title, body, timestamp, worktree, role snapshot, branch and baseline when available.

#### Scenario: Preserve work in progress
- **WHEN** the checkout has uncommitted work, local commits and several possible tasks
- **THEN** check reports the available facts and any unknown upstream status read-only, allowing the user to explain retained work

#### Scenario: Concurrent handoffs
- **WHEN** two sessions save separate decisions in one worktree concurrently
- **THEN** two distinct complete notes are independently readable after restart and interrupted writes leave no partial note visible

### Requirement: Read and retire only the selected note
Keel SHALL support `keel note list`, `keel note show <id>` and explicit `keel note clear <id>` scoped to the actual worktree. Reads MUST be non-consuming and independent of legacy shift and HANDOFF.

#### Scenario: A later session needs one of two decisions
- **WHEN** another host opens the same worktree after branch, role or base drift
- **THEN** the list identifies each title and ID and repeated reads return the selected content with differences flagged for review
- **AND THEN** explicit clearing removes only that note

#### Scenario: Invalid or foreign note
- **WHEN** an ID is absent, invalid, outside the worktree's note store, or belongs to another same-role worktree
- **THEN** show and clear refuse without exposing or deleting unrelated data

#### Scenario: Historical data remains inert
- **WHEN** historical shift data, a valid HANDOFF pointer and fresh notes coexist
- **THEN** note actions leave the historical records, pointer, task status, sessions and deliveries untouched
