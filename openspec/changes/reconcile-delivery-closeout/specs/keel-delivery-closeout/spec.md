## ADDED Requirements

### Requirement: Recover a delivery package from live evidence
Keel SHALL track a package by original issue, task and candidate. It SHALL distinguish delivered, awaiting acceptance, blocked, deferred, duplicate, and superseded, expose the evidence and owner with a recheck trigger, and inspect only explicitly linked temporary resources.

#### Scenario: A package spans repositories and only some changes land
- **WHEN** a package links multiple PRs and related issues, with one missing from the expected target branch or at a different candidate
- **THEN** the check reports the incomplete or stale evidence and does not consider the package delivered

#### Scenario: Merge and acceptance are separate
- **WHEN** all named changes have merged but the original receipt, exact candidate sign-off, or applicable OpenSpec evidence is missing
- **THEN** the check reports the gap without accepting evidence from a different package

#### Scenario: Resume after interruption
- **WHEN** a caller rechecks after a network outage, interrupted process, reopened issue, or thread change
- **THEN** Keel reports current evidence, leaves unknown work unassigned, and identifies new risks with stable IDs without resubmitting or sending work

#### Scenario: Preserve the original checkout
- **WHEN** the package names a kept or checked-out ref
- **THEN** the check lists remaining resources and keeps the ref and any local changes

### Requirement: Guard writes with scoped authority and verified evidence
Keel SHALL default to read-only. An issue close is allowed only when the target repository has scoped authorization, the operator confirms that issue and its exact preview, all evidence is current and sufficient, and the restart-safe record prevents replay. Age and a duplicate or superseded decision alone MUST NOT authorize a write.

#### Scenario: Preview and confirmation are scoped to the current target
- **WHEN** the target repository grants issue-close and the operator confirms the complete current evidence for the original issue
- **THEN** Keel rechecks authorization and evidence, records intent before requesting closure, and reads back the issue after the request

#### Scenario: Recover after an uncertain close
- **WHEN** a previously requested issue close is interrupted or the issue is later reopened
- **THEN** a check reports current remote state and the pending or reopened operation and no second close is sent automatically
