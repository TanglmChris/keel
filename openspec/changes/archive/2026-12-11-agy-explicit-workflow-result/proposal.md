## Why

#544 requires workflow clients to retrieve a result by original attempt on more than one harness. Codex already supports explicit result collection. AGY has local delivery receipts and result capture for legacy todos, but an explicit workflow attempt cannot opt in without creating a todo.

## What Changes

- Let managed AGY delivery opt in using the existing `deliver --expect-result` convention.
- Let `agy result --role <role> --record <id>` read from the original delivery claim without contacting ACP.
- Preserve the existing managed role, receipt, per-role lock and permission behavior. The client gets a result observation owned by the original attempt.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution` adds explicit AGY result collection.

## Impact

The managed AGY CLI and result contract gain an opt-in read path. Production orchestration, attempt admission, E1 qualification and automatic recovery remain separately tracked in #544.
