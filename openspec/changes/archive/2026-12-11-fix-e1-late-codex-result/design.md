## Context

- F1 — Kaiwu K2 observed a completed original turn with an available final answer. After all known fixture writers exited, native descending items were commandExecution, agentMessage/final_answer, userMessage. The original v1 candidate then emitted no-valid-final-result.
- F2 — The #585 result reader and legacy Chat share a single newest-item read. #544 E1 receipts carry qualified workflow registration and are already checked for exact original worktree, thread, turn and endpoint generation.

## Decisions

- D1 — Select a separate reader only for an already qualified E1 receipt. Page through the recorded original turn, validate returned row turn identity, ignore well-formed non-answer items, and require exactly one native final-answer item with a matching attemptId and nonblank result. An additional final-answer item makes the observation ambiguous even when its envelope is for another attempt.
- D2 — Use the caller's observation budget across item pages. Unreadable, malformed or stalled pagination leaves observation unknown and yields no text. A complete stream with no valid unique answer or an item from another turn is unavailable. Recheck existing ownership before returning text. No turn, receipt or deployment stop state changes.
- D3 — Keep ordinary #585 reads, old Chat results, E1 version pinning, and the existing commit 7960da28 intact. A separate child candidate records the exact native red and green at Codex 0.173.0, including actual tool exit and wrong, absent or ambiguous answers.
