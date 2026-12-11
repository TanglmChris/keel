## Purpose

Define how a role declares what it is waiting for in the chat, and how a host-scheduled `keel patrol`, run as the coordinator's role, notifies the roles whose conditions are met and routes labelled issue updates to roles, writing nothing when nothing is new and never fetching or scheduling.

## Requirements

### Requirement: Host resource monitoring is retired

Keel MUST NOT inspect host disk capacity or quota files for periodic workflow coordination.

#### Scenario: A checkout retains legacy telemetry settings
- **WHEN** `keel tick` or `keel patrol` runs in a repository with old disk and quota settings
- **THEN** neither command reads the telemetry and `keel patrol` reports retirement

### Requirement: A branch tick job uses stable Node

The launchd job that Keel prints MUST name a stable Node installation and a PATH without versioned Keel plugin cache directories.

#### Scenario: Node has both a stable shim and a versioned binary
- **WHEN** `keel tick task` runs through the stable shim
- **THEN** its ProgramArguments use the stable shim and doctor identifies a job referring to a missing versioned binary

### Requirement: A branch tick job uses durable directories

When Git has a main checkout, a branch tick job MUST address it with `--repo` and use the filesystem root as its working directory. Doctor MUST report missing directories and temporary worktree paths in existing Keel jobs.

#### Scenario: A tick job is generated from a linked worktree
- **WHEN** `keel tick task --json` runs in a temporary worktree
- **THEN** the job names the main checkout, starts at the filesystem root, and is printed without installation

### Requirement: Doctor reports branch tick health

Every explicit `keel tick` MUST record its local heartbeat while preserving historical patrol records. Doctor MUST read the heartbeat without contacting a scheduler. If a repository declares `sync: lock: true`, a missing heartbeat MUST be reported. A malformed or stale recorded heartbeat MUST be reported.

#### Scenario: A declared branch synchronization tick did not run recently
- **WHEN** the recorded tick is two hours old and `keel --doctor` runs
- **THEN** doctor names the last time and points to `keel tick task`

### Requirement: Tick handles branch synchronization only

`keel tick` MUST perform only authorized branch synchronization and record its heartbeat. `keel tick task` MUST print a job for this operation without requiring a coordinator, role or former patrol configuration.

#### Scenario: No branch locks require renewal
- **WHEN** `keel tick --json` runs with an old patrol configuration and no eligible branch locks
- **THEN** the result is `{"sync":[]}` and no jobs, chat deliveries or quota checks run

### Requirement: Doctor identifies retired launchd jobs

Doctor MUST report legacy chat waker and chat bridge LaunchAgents as retired. It MUST preserve their contents and MUST NOT suggest rebuilding them.

#### Scenario: A legacy launchd job remains
- **WHEN** `keel --doctor` runs with an old chat waker plist in the LaunchAgents directory
- **THEN** the output names that retired job and the file is unchanged
