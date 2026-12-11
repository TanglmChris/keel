## MODIFIED Requirements

### Requirement: Delivery claims prevent duplicate turns

Keel MUST persist a `pending` claim after session preparation and before `session/prompt`. Failed preparation MUST preserve existing claims. Repeated delivery of a `delivered` record MUST return its claim offline. A `pending` or `permission-blocked` claim MUST refuse automatic replay. On `end_turn`, Keel MUST persist the delivered outcome and any verified result before waiting for session cleanup.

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

#### Scenario: A verified prompt result arrives before session cleanup
- **WHEN** the original prompt returns a confirmed final result and native session cleanup is still pending
- **THEN** the result is already readable from the durable claim. The role lock remains held through cleanup.
