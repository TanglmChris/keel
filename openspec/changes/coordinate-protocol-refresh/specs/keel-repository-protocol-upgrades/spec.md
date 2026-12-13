## Purpose

Coordinate reviewed Keel protocol upgrades for a Git repository with multiple worktrees and supported host session boundaries.

## ADDED Requirements

### Requirement: A repository applies a reviewed protocol patch once per eligible checkout

Keel MUST share the maintainer-reviewed protocol patch and policy in the local Git common directory. It MUST default to manual mode and apply automatically only when the maintainer explicitly enables the exact reviewed patch. Application MUST preserve user content and leave changes uncommitted.

#### Scenario: Concurrent session boundaries share the same review
- **WHEN** eligible worktrees encounter startup, resume or compact with the same approved plan
- **THEN** both checks use one shared patch and serialize application
- **AND THEN** repeating a boundary does not reapply a successful patch

#### Scenario: The reviewed patch cannot safely be applied
- **WHEN** a worktree is dirty, detached, protected, on an incompatible base or in an unfinished Git operation
- **THEN** the patch is deferred without rewriting project files
- **AND THEN** the reason and recovery entry point are reported

### Requirement: Protocol status distinguishes disk and effective session state

Keel MUST report the disk stamp, target version, pending or applied state and next action for every worktree. Session and plugin effectiveness MUST be reported as unknown unless observed by the host. Lifecycle checks MUST leave a durable application receipt and detect an interrupted or rolled back application.

#### Scenario: The host has no clear event
- **WHEN** the runtime does not emit an observable clear event
- **THEN** the next supported startup or resume checks the same shared plan

#### Scenario: An operator rolls back an unchanged applied patch
- **WHEN** an authorized operator requests rollback with the verified applied image intact
- **THEN** the reviewed diff is reversed and automatic reapplication pauses for that worktree
