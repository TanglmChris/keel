# keel-resource-lock Specification

## Purpose

Leases on shared resources between sessions: exclusive, bounded, explained, visible to every worktree, and ended by release or noticed expiry with the waiters told. A lease is a coordination signal and enforces nothing.

## Requirements

### Requirement: A branch lock is a lease kept as a remote ref and updated only by fast-forward

`keel lock acquire --branch <b>` MUST keep the lease as the ref `refs/keel/lock/<b>` on the branch's remote: a commit carrying `keel-lock` (`held`/`released`), `Holder` (`keel lock`'s holder plus `@<device>`), `Device`, `Seq`, `Expires` and `Head`, whose parent is the lock commit observed after fetching that ref. It MUST push without force, so of two devices acting on one observed lock exactly one succeeds. `--for` MUST default to the TTL and `--note` to `work on <b>`.

#### Scenario: Two devices race for a free branch
- **WHEN** devices A and B, with the same bare remote and no lock for `feat`, both run `keel lock acquire --branch feat` at once
- **THEN** exactly one exits 0 and the other exits 1 saying the lock was taken, and the remote's `refs/keel/lock/feat` holds one `held` commit with `Seq: 1`

#### Scenario: The record names its holder
- **WHEN** role `pm` on device `mac-1a2b3c4d` acquires `feat`
- **THEN** the lock commit's `Holder` is `pm@mac-1a2b3c4d`, `Head` is the remote's sha for `feat`, and `Expires` is the TTL after the push

### Requirement: A branch lock is exclusive across devices and renewed by its holder

`keel lock acquire --branch` MUST refuse, exiting 1 and pushing no lock commit, when the lock is `held` by another device and not past its `Expires` plus 5 minutes, naming the holder, the expiry and the `Head`, and MUST record the requester as a waiter. The holder acquiring again MUST renew with a later expiry and a higher `Seq`.

#### Scenario: A second device is refused and waits
- **WHEN** A holds `feat` and B, as role `verify`, runs `keel lock acquire --branch feat`
- **THEN** B exits 1 naming `pm@mac-1a2b3c4d`, the expiry and the head, the remote lock is unchanged, and `verify` is listed as a waiter

#### Scenario: The holder renews
- **WHEN** A runs it again
- **THEN** it exits 0 and the lock carries `Seq: 2` and a later `Expires`

### Requirement: A branch lock is acquired only where the previous holder finished

`keel lock acquire --branch` MUST refuse, exiting 1 and pushing nothing, while the local branch does not contain the lock's `Head` or the remote branch's tip after fetching, saying to fetch and integrate first.

#### Scenario: A device that is behind is refused
- **WHEN** A released `feat` with `Head` C3 and B's local `feat` is at C1
- **THEN** B's acquisition exits 1 naming C3, and the lock stays `released`

#### Scenario: A device at the head acquires
- **WHEN** B fast-forwards `feat` to C3 and acquires
- **THEN** it exits 0 and the lock is `held` by B with `Seq` one higher

### Requirement: An expired branch lock is taken over with a warning, and a live one only by breaking it

When the lock is `held` by another device and past its `Expires` plus 5 minutes, acquisition MUST take it, record `Took-over` naming the previous holder, and print the last `Head` that holder recorded beside the remote branch's sha. A live lock MUST be taken only by `--break "<reason>"`, which records `Broke` with the reason, and `--break` without a reason MUST exit 2. Neither MUST use a force push.

#### Scenario: An expired lock is taken and the gap is shown
- **WHEN** A stopped renewing 40 minutes ago with `Head` C2 while the remote `feat` is at C4, and B's `feat` is at C4
- **THEN** B's acquisition exits 0 with `Took-over: pm@mac-1a2b3c4d`, and the output shows C2 and C4

#### Scenario: A live lock needs an explicit break
- **WHEN** A's lock is live and B runs `keel lock acquire --branch feat --break "A's machine is gone"`
- **THEN** it exits 0, the lock carries `Broke: pm@mac-1a2b3c4d — A's machine is gone`, and the remote ref advanced by fast-forward

### Requirement: Releasing a branch lock confirms the push

`keel lock release --branch <b>` MUST, for the holder of a live lock, require a clean worktree and one `git ls-remote` showing the remote branch at HEAD or a descendant of it locally, then push a `released` commit with that sha as `Head` and, when a note was handed over, its archived path as `Note`. Otherwise, or for another device's lock, it MUST exit 1 and push nothing. It MUST clear the local waiter list.

#### Scenario: Release after a verified push
- **WHEN** the holder's `feat` is clean and pushed, and it releases
- **THEN** it exits 0, the remote lock is `released` with `Head` equal to the remote's `feat`, and the local waiter list is empty

#### Scenario: Release refuses unpushed work or another device's lock
- **WHEN** `feat` has a commit the remote lacks, or B releases a lock A holds
- **THEN** it exits 1 naming the commit and `git push origin feat`, or naming A, and the lock is unchanged

### Requirement: Keel pushes a lock ref only under `device-sync`, and a work branch only under `push`

Every Keel command that pushes a lock ref MUST refuse with exit 3 naming `device-sync` when `authorize:` does not declare it, and push nothing. Keel MUST push a work branch only where `push` or a matching `push:<glob>` covers it and it is not `push-protected`, MUST NOT force, create a tag or delete a ref, and MUST run the repository's push hooks, reporting a failing hook once.

#### Scenario: Undeclared authorization pushes nothing
- **WHEN** `authorize:` lacks `device-sync` and `keel lock acquire --branch feat` runs
- **THEN** it exits 3 naming `device-sync` and the remote is unchanged

#### Scenario: A branch outside `push:` is not pushed
- **WHEN** `device-sync` and `push:claude/*` are declared and the tick renews the lock of `feat`, which has an unpushed commit
- **THEN** the lock is renewed, `feat` on the remote is unchanged, and the output names `push:claude/*`

### Requirement: A repository may require the branch lock at its sync points

Keel MUST read an optional `sync:` declaration from `keel/config.yaml` with the keys `lock` (a boolean, default false) and `ttl` (`<n>m` or `<n>h`, 5 minutes to 24 hours, default 30 minutes). Anything else MUST be named by `keel context` and `keel --doctor` and MUST behave as absent. Without `lock: true` no gate, guard, check, hook, hand-over or next action MUST behave differently from before.

#### Scenario: A valid declaration is read
- **WHEN** `sync:` declares `lock: true` and `ttl: 45m`
- **THEN** the lock is in force and leases last 45 minutes

#### Scenario: An unreadable declaration is named and ignored
- **WHEN** `sync:` declares `ttl: soon` or an unknown key
- **THEN** `keel context` and `keel --doctor` name it and nothing behaves differently from a repository with no declaration

### Requirement: Doctor reports the branch locks of this device

`keel --doctor` MUST print a `sync` line naming the `sync:` declaration, this device's id, each branch lock this device holds with its expiry and last renewal, and that branch locks are renewed by the tick.

#### Scenario: A held lock is reported
- **WHEN** this device holds `feat`'s lock
- **THEN** the `sync` line names `feat`, its expiry and its last renewal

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
