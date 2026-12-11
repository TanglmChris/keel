# Git branch locks (#526)

    keel lock acquire --branch feat [--for 45m] [--note why] [--push]
    keel lock acquire --branch feat --break "the other machine is gone"
    keel lock release --branch feat
    keel lock list

The lease is the ref `refs/keel/lock/<branch>` on the branch's remote (its
upstream remote, else `origin`). Each update is an empty-tree commit whose
message carries `keel-lock: held|released`, `Holder` (this lease holder, a role
or worktree, followed by `@<device>`), `Device`, `Seq`, `Expires`, `Head` (the
remote's sha for the branch) and `Reason`, plus `Took-over:` or `Broke:` when
taken, and its parent is the lock commit observed after fetching. The push uses
no force, so of two devices acting on the same observation git accepts exactly
one; the other is told the lock was taken. A default `git fetch` does not bring
`refs/keel/*`; Keel fetches it by an explicit refspec.

- A free branch, or one released whose `Head` the local branch contains, is
  acquired; a device whose branch does not contain the previous holder's `Head`
  or the remote branch is refused until it fetches and integrates.
- The holder acquiring again renews: a later `Expires` and a higher `Seq`.
- A lock held by another device is refused, naming holder, expiry and head, and
  the requester is recorded here as a waiter, until it is past `Expires` plus a
  5-minute grace: then it is taken over with `Took-over:` and the output shows
  the last head that holder recorded beside the remote's sha. A live lock is
  taken only with `--break "<reason>"`, recorded as `Broke:`.
- `release` requires the lock to be this device's and live, the worktree that
  has the branch checked out to be clean, and the remote branch to contain the
  local one; it then publishes `released` with that `Head` and clears the locally recorded waiters.
- `--for` defaults to `sync: ttl:` (30 minutes), `--note` to `work on <b>`.
  `--push` first pushes the branch itself, fast-forward, where `push` or a
  matching `push:<glob>` covers it and it is not `push-protected`.

Keel pushes a lock ref only under `authorize: device-sync`; without it
`acquire` and `release --branch` exit 3. Every push runs the repository's hooks,
and a failing hook is printed once and leaves the lease to lapse. A refusal
exits 1 and a malformed request 2. A branch lock cannot stop
`git push` by hand; git's own non-fast-forward refusal is the last guard.

This machine's name is a random id with the host name, written once to
`keel-chat/device.json`; `KEEL_DEVICE` names the device instead where several
share one store. `keel lock list` and `keel sync status` show each branch lock
as last fetched; `keel sync status --verify` also says when the remote's lock
has moved since.

Local named resource leases have been retired. Existing records are left in place.
