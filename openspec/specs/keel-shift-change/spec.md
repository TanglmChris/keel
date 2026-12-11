# keel-shift-change Specification

## Purpose

A coordinated shift change for a role's session: requested by a coordinator, checked for loose ends, handed over through a transient note kept outside every worktree, and resumed by the new shift.

## Requirements

### Requirement: Historical shift notes cannot start sessions

Keel MUST preserve stored shift notes and refuse old shift commands. Context projection MUST use its repository authority and MUST NOT resume a saved shift.

#### Scenario: Legacy state remains inert
- **WHEN** an old shift request or handoff remains present when a session starts
- **THEN** the projection launches nothing and the retained note is unchanged
