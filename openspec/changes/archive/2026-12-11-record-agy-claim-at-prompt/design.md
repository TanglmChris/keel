## Context

- F1 — AGY delivery serializes under the existing role lock, verifies the recorded worktree, then resumes the native session and applies its stored mode and model before `session/prompt`. These preparation calls do not submit an ACP prompt.
- F2 — The current adapter writes its pending claim before resume and configuration. This permanently blocks the same record after a known pre-prompt failure, just as if execution were already uncertain.

## Decisions

- D1 — Perform the existing host preparation under the same role lock. Only reserve the new record immediately before sending `session/prompt`. A failed setup leaves the previous claim store byte-identical and the same record eligible for a later first submission.
- D2 — Retain existing pending and permission-blocked records and the post-prompt unknown behavior. A process can still exit between reservation and send, and a later caller must preserve that uncertainty. Reuse the existing public delivery and result shapes.

## Expectation alignment

This is the original attempt's native submission boundary under #544. No new policy, deadline, retry loop, or second host is involved. Cross-host successor admission, live approval and external effects remain with #544.
