## ADDED Requirements

### Requirement: Historical mailbox records remain inert

Keel MUST preserve existing mailbox and chat records without reading them for delivery, resetting cursors or writing new records.

#### Scenario: Legacy state remains inert
- **WHEN** `keel chat` or `keel mail` runs in a repository with a saved unread message
- **THEN** the command refuses retirement and the message files and cursors are unchanged

## REMOVED Requirements

### Requirement: Chat records are immutable files in a repository-shared store

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Roles are bound to a worktree and may carry aliases

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Groups have maintained membership, direct groups, and archive

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Cursors give every member their own unread state and receipts

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Todos are lightweight records that can link an issue

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Records can be edited, retracted, and searched without losing history

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Times are stored with offset and shown in local time

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Humans can read and post from the terminal and a transcript

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Only a mention wakes a session, and the notice is host-neutral

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Presence is visible and only an owner-installed waker launches a member

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Loop guards stop runaway agent traffic

**Reason**: Keel chat and its mail alias are retired.

### Requirement: 5.83 mail migrates and `keel mail` keeps working

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Chat grants nothing and gates nothing

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A model-free check tells a scheduler whether to start a turn

**Reason**: Keel chat and its mail alias are retired.

### Requirement: An owner-installed waker starts one turn per addressed record

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A record can supersede an earlier one, and unread shows only the current version, newest first

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A record can ask for an acknowledgement, and who has given it is listed

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A structural digest summarizes what changed since a time

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A group member can be listen-only

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Keel stamps the time and answers --help

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A host-run session does not act as the worktree's role

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Binding drift is reported and removed bindings can be pruned

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A role can be parked on purpose

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Two live sessions on one role are reported

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A role can be renamed

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A role records its own session and wakes only one that still exists

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A session whose directory is gone is explained, not resumed

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A reply addresses the role it answers

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A parked role's gone session is not reported, and a binding can be removed

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A sender can post without waking

**Reason**: Keel chat and its mail alias are retired.

### Requirement: A record wakes a session once and the wake lists what is new

**Reason**: Keel chat and its mail alias are retired.

### Requirement: Direct chat reads include canonical participants

**Reason**: Keel chat and its mail alias are retired.
