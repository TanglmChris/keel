## Why

After a controller exits before recording its acknowledgement, an offline Codex currently makes a portable repeat report unknown even while the original result query sees the retained acknowledgement.

## What Changes

Reuse an owned, explicit original Codex receipt to acknowledge a portable repeat from local evidence. Preserve existing ownership, identity, request contract and uncertain-submission handling.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution` — durable confirmation for a portable repeated submission.

## Impact

A portable caller can recover the same acknowledgement after a lost response and an endpoint outage. Current result verification continues through its native read paths.
