## ADDED Requirements

### Requirement: Context requires the branch lock before a task

Where `sync: lock: true` is declared and `keel context` would report `task-start` or `task-complete` next while the branch's last fetched lock is not held live by this device, it MUST report `nextAction` `lock-acquire` with `keel lock acquire --branch <b>`, naming the holder in the reasons. It MUST keep `status` and the selection.

#### Scenario: A branch held elsewhere sends the session to acquire
- **WHEN** context would be `ready` with `task-start`, and the fetched lock of the branch is held live by another device
- **THEN** `nextAction.kind` is `lock-acquire` with `keel lock acquire --branch feat`, the reasons name the holder, and `status` and the selection are unchanged

#### Scenario: A released lock also sends the session to acquire
- **WHEN** the lock was released by this worktree's role on another device
- **THEN** `nextAction.kind` is `lock-acquire` with `keel lock acquire --branch <b>`

#### Scenario: A device that holds the lock is not redirected
- **WHEN** this device holds a live lock
- **THEN** `nextAction` is what it is without the declaration

### Requirement: Explicit managed delivery does not select continuity authority

Codex managed-role bindings in the repository's Git common directory MUST describe only local endpoint, worktree, thread and delivery lifecycle state. They MUST NOT select an OpenSpec owner, grant task authority, or replace keel context. Starting a role MUST NOT adopt an unrelated desktop chat.

#### Scenario: An explicit delivery reaches the managed role
- **WHEN** `keel codex deliver` sends an explicit attempt to an owned role
- **THEN** the work input is submitted through that role's registered endpoint
- **AND THEN** the binding does not select or authorize an OpenSpec task
## MODIFIED Requirements

### Requirement: The bootstrap states what memory may hold and when it is rechecked

The installed bootstrap block MUST tell the session three things about memory:
- write to memory only what the next session would get wrong without it and the repository cannot answer, and never a one-off slip;
- keep one fact per entry;
- recheck memory after fixes and at releases.

The block MUST stay within its documented byte budget, and Keel MUST NOT read or write the host's memory.

#### Scenario: A fresh install carries the memory rule
- **WHEN** `keel --install` runs in an empty repository
- **THEN** its `AGENTS.md` managed block says memory holds only what the repository cannot answer, and names a recheck at a release, within the bootstrap byte budget

## REMOVED Requirements

### Requirement: Context sends the session to the lock before a task

**Reason**: Its replacement specifies the retained behavior of the retired workflow.

### Requirement: Managed host bindings do not select continuity authority

**Reason**: Its replacement specifies the retained behavior of the retired workflow.
