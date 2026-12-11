## ADDED Requirements

### Requirement: Query the result of an explicit attempt through a portable interface

`keel workflow result --role <role> --record <attempt-id> --json` SHALL query the exact
original explicit workflow attempt. It SHALL report role and record, delivery acknowledgement,
execution observation and result observation independently. It SHALL reuse existing checks
for original identity and ownership and SHALL NOT submit or resume work.

#### Scenario: One caller queries either verified adapter's original attempt
- **WHEN** an explicit managed Codex or AGY attempt yields a valid result for its original ID
- **THEN** the same command returns the requested identity, acknowledged delivery, completed execution, and the available result
- **AND THEN** repeated reads preserve both the response and durable records in a stable host state

#### Scenario: Execution and result evidence separate blockage and unknown states
- **WHEN** a known delivery completes without a valid result, fails with a typed resource limit, or hits a verified permission block
- **THEN** delivery stays acknowledged and execution reports completed or blocked, with a separate unavailable result
- **WHEN** the original host is unreachable or submission is uncertain
- **THEN** the query retains the delivery evidence and leaves unproved execution or result unknown

#### Scenario: No receipt or conflicting ownership never triggers input
- **WHEN** the record is absent or the registered ownership is ambiguous
- **THEN** the command reports unobserved or unknown as appropriate and returns no result bytes
- **AND THEN** neither adapter receives a submission, resume, or state mutation
