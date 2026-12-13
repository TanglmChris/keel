## Context

- F1 — The normal completion gate correctly refuses unfinished tasks. A paused change can still be selected explicitly, so a pause is not an audited terminal state.
- F2 — Native continuity and the Keel gates derive selection from the active OpenSpec directory. Linked worktrees can still carry older copies.
- F3 — Git-tracked evidence may be ignored at its destination. Existing archive handling preserves that evidence in the index.

## Decisions

- D1 — Require a reviewed snapshot, scope, owner authority, reason, replacement reference and evidence summary. Confirm the exact preview. Recheck the directory contents, linked worktree guards and active dependency references on confirmation.
- D2 — Move only the selected checkout's original change into a distinct superseded archive location. Record an auditable disposition beside the original artifacts. Keep original task checkboxes, findings and evidence untouched. Never synchronize proposed specs for a superseded change.
- D3 — Use a shared Git-local receipt to exclude the superseded name from Keel scheduling and gates in other linked checkouts, leaving their contents intact. Divergent copies block confirmation. New clones recognize durable archived records from Git history.
- D4 — Reserve the terminal transition before moving. A retry with the same approved snapshot finishes an interrupted move and reconciles ignored tracked evidence. Guarded acceptance and ordinary archive continue through change-close.
