## Why

A workflow can already deliver and observe an owned Codex attempt under its own ID. Keel's verified result collection still requires an active chat todo, which leaves a workflow that owns its own tasks to reimplement the native result checks.

## What Changes

- Let the caller opt in to a result when directly delivering a new attempt to its existing managed Codex role.
- Read the result for that exact attempt through a public Codex command. Report pending, unavailable, and unknown evidence distinctly.
- Keep workflow validation, task closure, and durable acceptance with the caller. Preserve the original chat todo result path and historical receipts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `keel-portable-task-execution` gains result observation by an external attempt ID on the managed Codex adapter.

## Impact

The change touches the managed Codex CLI, bounded original-turn and final-answer reads, and the associated behavior tests and command documentation. It adds an opt-in marker to new delivery claims. Other adapters, role registration, authorization, execution recovery, and deployment follow their existing contracts. [Keel #544](https://github.com/TanglmChris/keel/issues/544)
