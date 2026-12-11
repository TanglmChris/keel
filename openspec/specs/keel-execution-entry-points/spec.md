# keel-execution-entry-points Specification

## Purpose

Define which explicit commands can submit managed work and how former coordination entry points handle historical state.

## Requirements

### Requirement: Chat and shift operations are retired
Keel SHALL refuse chat, mail, shift, chat patrol and host drain commands with an explicit retirement message before opening a host or modifying stored data. Keel SHALL stop installing notification hooks for these workflows. A scheduled Keel tick SHALL leave chat and shift records untouched and SHALL continue the separately authorized Git branch lock maintenance. Existing native registrations and explicit workflow dispatch SHALL remain available.

#### Scenario: Old scheduled input and explicit dispatch coexist on upgrade
- **WHEN** a repository contains historic unread records and pending shift state and a caller invokes a retired command or an existing scheduled tick
- **THEN** no record is consumed, no native work is started for a retired workflow, and no queued shift is processed.
- **AND THEN** an explicit managed delivery retains the registered thread and the normal receipt and deduplication behavior.

### Requirement: History cannot enable a retired workflow
Retired implementations SHALL be absent from the runtime package. Native execution SHALL retain old role binding and historical receipt identities. A historical chat record ID SHALL remain ineligible for a new workflow result enrollment.

#### Scenario: Explicit execution adjacent to historical records
- **WHEN** managed workflows use a repository with legacy chat data after the runtime removes chat and shift
- **THEN** an existing historical record ID is protected from reenrollment and other explicit work can proceed through the original native role.
