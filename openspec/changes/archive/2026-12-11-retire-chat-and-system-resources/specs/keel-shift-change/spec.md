## ADDED Requirements

### Requirement: Historical shift notes cannot start sessions

Keel MUST preserve stored shift notes and refuse old shift commands. Context projection MUST use its repository authority and MUST NOT resume a saved shift.

#### Scenario: Legacy state remains inert
- **WHEN** an old shift request or handoff remains present when a session starts
- **THEN** the projection launches nothing and the retained note is unchanged

## REMOVED Requirements

### Requirement: A coordinator requests a shift change and the role is woken

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: The readiness check reports what would be lost or left running

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: The outgoing shift leaves a note and closes the request

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: The coordinator starts the new shift once its note waits

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: The new shift resumes from the note

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: Shift state is visible

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: The coordinator starts the others before its own shift ends

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A role's note is filed under the role from any worktree

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: Status suggests only what works

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A session changes its own shift and is woken once its next session starts

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A role neither starts itself nor loses its note to another worktree

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A cleared shift's conversation stays findable

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A past shift is shown in full

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A resumed note's commits are checked against the remote

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A CLI session changes its own shift and the next one is named for its start

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A session changes its own shift with one slash command

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: The CLI hand-over and wake keep to the measured host contract

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: The shift check reminds the session to recheck memory

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A shift note's session ids are not read as commits

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: Resume says when the worktree is on a branch already merged

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: Resuming a CLI shift removes its old sessions

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A hand-over never removes a worktree in use, and says why an old session stayed

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: An archived guard manifest is not a task in progress

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A CLI hand-over starts the new session on the owner's default model

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: `keel shift ready` says whether the old session will stay listed

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A session a hand-over replaced is told and cannot begin new work

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: Ready releases the branch lock after the check passes

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: The stored note lists what is not on the remote

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: Resume is the takeover

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: A hand-over waits while another device holds the branch

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.

### Requirement: Managed Codex hand-over uses explicit owned identity

**Reason**: Keel shift orchestration and its automatic wake and resume paths are retired.
