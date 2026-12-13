## Context

- F1 — Full installation can change protocol carriers, templates, configuration and host overlays. The existing protocol-refresh authorization covers the explicit refresh in one checkout.
- F2 — SessionStart runs on supported startup, resume and compact events with a bounded time budget. Worktree roles and guards already belong to their own checkout.

## Decisions

- D1 — Use one explicitly reviewed, single-parent Git commit per target version. Prepare and cache its scoped patch in the Git common directory. Reject unrelated files, permissions changes and edits outside the managed block in the carriers. One reviewed plan is authoritative across local worktrees. Swapping a plan is a fresh maintainer action.
- D2 — Keep mode manual until the maintainer explicitly enables automatic application for that patch. Lifecycle checks apply only the current worktree's eligible copy. Explicit CLI status lists all worktrees. Use the first available session boundary when a host does not deliver clear or compact events.
- D3 — Defer when the worktree is dirty, detached, in an unfinished Git operation, has an active guard or belongs to a read-only, shared or actively managed role. Require the expected base stamp and a complete, non-conflicting Git patch. Do not commit, push, reload plugins or assert that a session's instructions changed.
- D4 — Journal apply before writes and serialize repository-wide operations. Recheck the exact patch and target in the calling checkout. Explicit rollback checks the recorded post-image and prevents automatic reapplication there. If an interrupted patch is already fully visible, reconcile its status. Preserve partial or diverged files for review.
- D5 — Perform the optional authorized operation separately before final SessionStart output. Run the pure context projection again after a change. Surface only the disk stamp and a distinct unknown effective session protocol. Plugin discovery or reload is a separate concern.
