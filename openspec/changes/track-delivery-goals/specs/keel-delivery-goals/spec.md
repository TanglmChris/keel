## Purpose

Track the time and evidence between accepting a delivery goal and obtaining business acceptance across hosts and worktrees.

## ADDED Requirements

### Requirement: Stable goals retain budgets across attempts and handoff

Keel MUST persist the start, owner, acceptor, criteria and deadline history by goal ID. Managed and manual attempts MUST preserve the goal's start and budget and retain their own role or source and evidence timestamps.

#### Scenario: A retry keeps the original budget
- **WHEN** a linked worktree records a second attempt after a failure
- **THEN** the original start time and deadline remain visible and both attempts remain queryable

#### Scenario: Sign-off requires project evidence
- **WHEN** a host reports completion or an available receipt
- **THEN** execution or receipt progress is recorded with timestamps
- **AND THEN** business acceptance is recorded only following explicit evidence and an explicit sign-off from the named acceptor

### Requirement: Alert checks are durable and actionable

Keel MUST report the first observed failure, a configurable fraction of the deadline elapsed without a valid receipt, and a missed deadline without acceptance. Alerts MUST name responsibility, time used, estimate, reason and next action. Acknowledgements MUST bind the exact alert instance. Host timing is optional and never changes permissions, gates, delivery or acceptance.

#### Scenario: An interrupted sender rechecks the same stable alert
- **WHEN** a host retries alert lookup before acknowledgement
- **THEN** a pending valid alert retains its ID
- **AND THEN** acknowledgement suppresses duplicates and acceptance or deadline revision suppresses stale alerts

#### Scenario: No scheduler is available
- **WHEN** alerts are checked manually or from supported context projection
- **THEN** due alerts are visible on that check and the CLI reports that background delivery needs a host
