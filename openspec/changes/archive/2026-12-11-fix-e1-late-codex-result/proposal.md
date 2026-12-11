## Why

Kaiwu #601 found a result retrieval regression in E1 #544 at baseline 7960da28. On Codex 0.173.0, a completed tool can add an item after the matching final answer in the original turn. The single-item result read reports no valid answer even though the result is present.

## What Changes

- Read a uniquely matching original E1 final answer through bounded native item pagination.
- Reject missing, wrong-identity or ambiguous answers. Preserve unknown for incomplete observations.
- Verify the late item on a real pinned Codex host and preserve previous Chat, ordinary result, version and stop-write behavior.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: E1 result observation preserves the original final answer after late non-answer items.

## Impact

The candidate retains `keel-codex-workflow/v1`, Codex 0.173.0 and the existing receipt shape. The fix does not change admission, process authority, production or cross-host support.
