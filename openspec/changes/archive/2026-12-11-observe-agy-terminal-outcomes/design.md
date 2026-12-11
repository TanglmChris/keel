## Context

- F1 — In ACP v1, a prompt return of `refusal` or `cancelled` is a declared terminal outcome. The terminal reason belongs to the native reply, not model output. See [ACP prompt turn](https://agentclientprotocol.com/protocol/v1/prompt-turn#stop-reasons).
- F2 — Keel already preserves typed AGY quota outcomes independently from the execution result and permission denies. The currently unhandled terminal outcomes leave durable pending claims that the workflow cannot distinguish from transport failure.

## Decisions

- D1 — For the original explicit AGY workflow attempt, preserve the returned terminal evidence with the same durable acknowledgement used for limits. Report failed execution with reason `refused` or `interrupted` and withhold partial output. Existing role, original native session, and replay checks still apply.
- D2 — Preserve existing outcome shapes for a normal turn, quota stop, permission blockage, ordinary AGY dispatch, and unsupported or missing reasons. A previously pending or untyped receipt cannot be upgraded from history. The workflow still obtains external-effect and writer evidence independently.

## Expectation alignment

This carries the original terminal fact needed by #544 for continuation. It grants no new permission or authority and changes no budget or retry policy.
