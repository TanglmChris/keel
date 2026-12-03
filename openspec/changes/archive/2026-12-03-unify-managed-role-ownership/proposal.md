## Why

A single role registered in both Codex and AGY can receive the same todo twice. The portable query and result collector can also choose different hosts, hiding a recorded result behind the other host's acknowledgement.

## What Changes

- Serialize Codex and AGY registration for the same role and refuse a competing registration before contacting its host.
- Report existing conflicts before executing work, and keep independent roles dispatchable.
- Resolve portable status and collection from the original record's receipts with one rule. Preserve both receipts when the evidence conflicts.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: Shared managed-role ownership and consistent selection of per-todo receipt evidence.

## Impact

Codex and AGY managed CLI entry points, Codex registration, portable chat status and result collection, and stand-in host validation.

## Non-goals

Automatic cross-host transfer, process cancellation and external-effect reconciliation remain part of the broader #544 work. This change retains the current task closure, presence, and progress notification contracts.
