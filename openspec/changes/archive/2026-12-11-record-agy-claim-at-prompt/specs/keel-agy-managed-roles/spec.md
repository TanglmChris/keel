## MODIFIED Requirements

### Requirement: Delivery claims prevent duplicate turns

After session preparation succeeds, Keel MUST persist a `pending` claim before `session/prompt`. A failed resume or configuration step MUST leave the original claim store intact. Repeated delivery of a `delivered` record MUST return the existing claim offline without spawning `agy acp`. Delivery of an existing `pending` or `permission-blocked` claim MUST refuse automatic replay. On `end_turn`, Keel MUST persist `state: "delivered"`.

#### Scenario: Duplicate delivery returns recorded claim without spawning ACP
- **WHEN** `keel agy deliver` is invoked twice for the same record ID after the first delivery succeeded
- **THEN** the second invocation returns `state: "already-delivered"` (or the recorded delivered claim) without invoking `agy acp`

#### Scenario: Pending or permission-blocked claim refuses automatic replay
- **WHEN** a prior delivery failed mid-turn (`pending`) or stopped on an unapproved tool (`permission-blocked`)
- **THEN** a subsequent `deliver` for that record refuses replay and preserves the recorded claim state

#### Scenario: A saved receipt is available offline
- **WHEN** `keel agy status --role <role> --record <id> --json` queries a recorded attempt
- **THEN** it reports the recorded delivery, including a historical result if present, without contacting ACP

#### Scenario: Native session preparation fails before submission
- **WHEN** AGY rejects resume or recorded configuration before `session/prompt`
- **THEN** Keel leaves the claim store intact. A later submission of the same record may attempt its first prompt after preparation succeeds.
