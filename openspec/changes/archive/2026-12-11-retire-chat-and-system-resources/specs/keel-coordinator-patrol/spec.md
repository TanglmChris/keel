## ADDED Requirements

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

## REMOVED Requirements

### Requirement: A role declares what it is waiting for in the chat

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: Patrol notifies the roles whose conditions are met and writes nothing otherwise

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: Issue labels route issue updates to roles

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: The patrolling role is reminded to re-arm its schedule

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: Several roles may patrol, each over the roles it coordinates

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: A patrol run reports only what changed since the last one

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: The patrol's host task is declared and rendered, never installed by Keel

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: The patrol nudges idle roles directly

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: Quota thresholds are reported once each, and nudging pauses near the limit

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: A patrol recommends its next run

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: A host-run tick runs the patrol when due

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: The tick passes free disk and a declared quota to the patrol

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: The tick fetches issue state for the patrol when something needs it

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: A standing risk reaches the coordinator once

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: A commit wait names the branch it waits for

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: Work held only on this machine past 24 hours is a standing risk

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.

### Requirement: A work-held risk reads the same on every run and from local refs only

**Reason**: Scheduled chat coordination, issue polling, and host resource monitoring are retired.
### Requirement: Keel's launchd jobs name a node that outlives an upgrade

**Reason**: Its replacement specifies the retained behavior of the retired workflow.

### Requirement: Keel's launchd jobs name directories that outlive a worktree

**Reason**: Its replacement specifies the retained behavior of the retired workflow.

### Requirement: A silent tick is reported from its own state

**Reason**: Its replacement specifies the retained behavior of the retired workflow.

### Requirement: A tick job does not need a patrol

**Reason**: Its replacement specifies the retained behavior of the retired workflow.
