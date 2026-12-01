---
name: shift
description: Change this session's own shift by checking loose ends, writing the hand-off note, and arming the wake. Use when explicitly invoked by the user to hand off the shift.
user-invocable: false
disable-model-invocation: true
---

# shift

Run only when explicitly invoked by the user. Change this session's shift: leave a note for the next one and let Keel start it. The mechanism is `keel shift`; this skill only orders the steps. `docs/shift-change.md` in the Keel package says more when a step below is not enough.

## 1. Check for loose ends

```bash
keel shift check
```

Exit 0 means ready. Exit 1 lists items. Deal with each before going on, or stop and ask the owner when one is not yours to settle:

- Uncommitted changes, unpushed commits, a write guard, a lock lease, a linked worktree: commit and push, run `keel guard clear`, release the lease, or remove the worktree you made. Do not discard work to make the list empty.
- A process: the check already leaves out the keep-awake the host runs under this session, such as `caffeinate -i -t 300`. A server, watcher or job you started is yours: stop it, or ask the owner before leaving it running.

Then act on the `memory:` note: recheck what this session wrote to memory, and remove what this shift made untrue or what the repository can answer. It never blocks the shift.

A shift in the middle of a task throws away working state that compaction would have kept. If the task is not at a boundary, say so to the owner before going on.

## 2. Write the hand-off note

The note is all the next shift has. Put in it:

- what you did, and where it lives: branch, worktree, PR, issue, file;
- the next step, concrete enough to start from;
- what you are waiting on, and what it unblocks;
- what you left running or uncommitted on purpose, and why.

Name commits and branches by id; `keel shift resume` checks them against the remote. Carry over what the owner already approved, because the next shift cannot ask this one.

Leave out what the next session gets anyway: what `keel context` prints, what `keel/config.yaml` declares, such as the owner's language, and what memory already holds. Restated in a note, they go stale while their source moves on.

## 3. Hand over

Use a quoted heredoc, so backticks in the note are not run. When the owner let a listed process stay, add `--force-reason "<which process, and that the owner let it stay>"`.

```bash
keel shift ready --wake --file - <<'EOF'
<the note>
EOF
```

Read what it prints and do what it says for this host:

- Claude CLI background session: end your turn at once with one short line. A waiter replaces this session when it has finished, so do not start other work or ask the owner anything after `ready`: a session waiting on an answer is not replaced.
- Claude desktop app: it prints four steps. Take them without pausing when `keel/config.yaml` declares `self-shift` under `authorize:`, and ask the owner first when it does not.
- AGY (Antigravity CLI): AGY has no managed background wake adapter yet; store the note with `keel shift ready --file - <<'EOF'` (omit `--wake`), tell the owner the note path, and ask them to open a fresh AGY session and run `keel shift resume`.
- No chat role: `ready` is refused and names `keel chat role --set`. Bind a role first, or ask the owner who starts the new session.

The one line you end on names the note's path and where the next session starts.
