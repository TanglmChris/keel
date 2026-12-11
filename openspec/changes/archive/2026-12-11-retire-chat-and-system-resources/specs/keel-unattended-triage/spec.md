## ADDED Requirements

### Requirement: Host owns scheduling

Keel MUST NOT provide, imply, or claim a scheduling capability. Documentation and command output MUST attribute the loop to the host runtime rather than to Keel.

#### Scenario: Scheduling is attributed to the host
- **WHEN** the unattended-run documentation is inspected
- **THEN** it states that scheduling is a host capability such as `/loop` or cron
- **AND THEN** no Keel command starts, stops, or registers a recurring run
## REMOVED Requirements

### Requirement: Keel ships no scheduler

**Reason**: Its replacement specifies the retained behavior of the retired workflow.
