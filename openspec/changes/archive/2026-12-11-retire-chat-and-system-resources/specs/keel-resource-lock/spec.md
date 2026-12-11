## ADDED Requirements

### Requirement: Local resource leases are retired

The lock command SHALL reject newly acquiring, renewing or releasing local named resource leases. Listing SHALL show fetched branch locks and SHALL leave existing local lease files and chat records intact. Git branch locking SHALL remain available.

#### Scenario: Existing local lease survives new CLI operations
- **WHEN** a repository contains a legacy local resource lease and an operator lists locks, tries local acquire or release, and inspects the current shift
- **THEN** the old lease and mail stay unchanged, the named resource operations fail with a retirement diagnostic, and the old lease is absent from live lock and shift results.

### Requirement: The holder's branch locks are renewed by the tick

Where `device-sync` is declared, each `keel tick` MUST renew every branch lock this device holds whose worktree exists and then push the branch as `push` allows. The tick MUST NOT acquire, break or release a lock, and a failure MUST leave the lease to lapse.

#### Scenario: The tick renews from the filesystem root
- **WHEN** this device holds `feat`'s lock, `push` is declared, `feat` has a committed unpushed commit, and a tick started from `/` runs
- **THEN** the remote lock has a later `Expires`, its `Head` is the remote's `feat`, and the remote `feat` includes the commit

## MODIFIED Requirements

### Requirement: A branch lock is exclusive across devices and renewed by its holder

`keel lock acquire --branch` MUST refuse, exiting 1 and pushing no lock commit, when the lock is `held` by another device and not past its `Expires` plus 5 minutes, naming the holder, the expiry and the `Head`, and MUST record the requester as a waiter. The holder acquiring again MUST renew with a later expiry and a higher `Seq`.

#### Scenario: A second device is refused and waits
- **WHEN** A holds `feat` and B, as role `verify`, runs `keel lock acquire --branch feat`
- **THEN** B exits 1 naming `pm@mac-1a2b3c4d`, the expiry and the head, the remote lock is unchanged, and `verify` is listed as a waiter

#### Scenario: The holder renews
- **WHEN** A runs it again
- **THEN** it exits 0 and the lock carries `Seq: 2` and a later `Expires`

### Requirement: Releasing a branch lock confirms the push

`keel lock release --branch <b>` MUST, for the holder of a live lock, require a clean worktree and one `git ls-remote` showing the remote branch at HEAD or a descendant of it locally, then push a `released` commit with that sha as `Head` and, when a note was handed over, its archived path as `Note`. Otherwise, or for another device's lock, it MUST exit 1 and push nothing. It MUST clear the local waiter list.

#### Scenario: Release after a verified push
- **WHEN** the holder's `feat` is clean and pushed, and it releases
- **THEN** it exits 0, the remote lock is `released` with `Head` equal to the remote's `feat`, and the local waiter list is empty

#### Scenario: Release refuses unpushed work or another device's lock
- **WHEN** `feat` has a commit the remote lacks, or B releases a lock A holds
- **THEN** it exits 1 naming the commit and `git push origin feat`, or naming A, and the lock is unchanged

### Requirement: Doctor reports the branch locks of this device

`keel --doctor` MUST print a `sync` line naming the `sync:` declaration, this device's id, each branch lock this device holds with its expiry and last renewal, and that branch locks are renewed by the tick.

#### Scenario: A held lock is reported
- **WHEN** this device holds `feat`'s lock
- **THEN** the `sync` line names `feat`, its expiry and its last renewal

## REMOVED Requirements

### Requirement: A session leases a shared resource with an expiry and a note

**Reason**: Local system resource leases are retired.

### Requirement: A lease is exclusive, and a refused requester waits

**Reason**: Local system resource leases are retired.

### Requirement: A lease ends at release or at its noticed expiry, and waiters are told

**Reason**: Local system resource leases are retired.

### Requirement: Lock events reach the roles through the chat

**Reason**: Branch lock state is available from Git and the branch lock CLI after chat retirement.

### Requirement: The holder's leases are renewed by the tick and the prompt hook

**Reason**: The updated requirement covers the retained behavior after retirement.
