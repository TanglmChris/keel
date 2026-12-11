## Purpose

Define the group chat that sessions on different hosts and the owner share in a repository: the append-only store under the git common directory, roles and aliases, groups and their membership, mentions, todos, per-member read cursors, edits and search, local-time display, the human terminal and transcript surfaces, which records wake a session and the host-neutral notice that tells it, presence, loop guards, the migration of 5.83 mail and the `keel mail` compatibility commands, and that no record grants authority or gates anything.

## Requirements

### Requirement: Historical mailbox records remain inert

Keel MUST preserve existing mailbox and chat records without reading them for delivery, resetting cursors or writing new records.

#### Scenario: Legacy state remains inert
- **WHEN** `keel chat` or `keel mail` runs in a repository with a saved unread message
- **THEN** the command refuses retirement and the message files and cursors are unchanged
