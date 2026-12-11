# keel-worktree-role Specification

## Purpose

Define worktree role binding and lookup for managed execution, branch synchronization, and repository continuity.

## Requirements

### Requirement: Repository execution roles do not require chat
Keel SHALL expose a repository worktree role through `keel role`, independent of chat. A valid historical binding SHALL read under the same role. A new binding SHALL use the same on-disk role identity consumed by native host ownership and gate authorization. A conflicting existing binding SHALL require a separate explicit recovery decision.

#### Scenario: Role lookup and binding without a mailbox
- **WHEN** a new checkout selects an unused role and reads it from a different invocation, while another worktree queries the same repository
- **THEN** the first worktree resolves its role, the other remains unbound, and no message groups or transport state are created.
- **AND THEN** a conflicting rebind is refused and the original binding remains available to host commands.
