## ADDED Requirements

### Requirement: Managed Codex and AGY share exclusive role ownership
Keel MUST serialize managed Codex and AGY registration for the same canonical role within one Git common chat store. It MUST refuse an operation that would start or change execution when the other adapter has a registration for that role. An existing conflict MUST leave both registrations intact and MUST allow other roles to proceed independently.

#### Scenario: Registration establishes one managed host
- **WHEN** AGY start, Codex start, or Codex register attempts to register a role that another adapter has registered or is registering
- **THEN** the contender reports the conflict or pending registration before contacting its host

#### Scenario: Dual registration blocks delivery without blocking an independent role
- **WHEN** one role has both a Codex and an AGY registration and an addressed record is delivered through tick, drain, or the direct CLI
- **THEN** both hosts refuse that role before starting work, the registrations retain their bytes, and tick can deliver an independent role's addressed record

#### Scenario: One legal host receives a todo once under concurrent ticks
- **WHEN** concurrent ticks reach a todo for a role with exactly one managed host
- **THEN** at most one native turn starts for the todo and the acknowledged receipt can still be queried by its original ID

#### Scenario: A former role name still participates in managed ownership
- **WHEN** a role has been renamed in chat while a competing host still has the former name registered or its registration is in progress
- **THEN** the current name remains subject to that competing registration or lock before any native work starts

### Requirement: Portable managed receipt selection is consistent
Keel MUST apply the same original-record evidence selection to portable status and result collection. It MUST accept a single matching host receipt and preserve the existing native result checks. Competing evidence MUST leave the portable delivery state unknown, report the ownership conflict, and preserve both host receipts.

#### Scenario: A single original receipt is selected for status and collection
- **WHEN** multiple registrations exist but only one adapter has a receipt for the queried todo
- **THEN** show and collection use that same receipt and keep task closure independent

#### Scenario: Conflicting durable receipts are visible and cannot be collected
- **WHEN** both adapters have evidence for the same todo and Keel cannot establish a unique receipt
- **THEN** status reports unknown with a conflict reason, collection refuses before consulting either native host, and both receipts are preserved

#### Scenario: A null AGY registration contributes no readable task receipt
- **WHEN** a task has a readable Codex receipt and the other adapter's registration contains JSON null
- **THEN** status and collection report the original Codex receipt and leave the damaged file intact
