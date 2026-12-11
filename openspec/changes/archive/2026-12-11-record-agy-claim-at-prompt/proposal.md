## Why

A managed AGY attempt can be blocked by a failure while restoring the original session or applying its recorded configuration, before the host receives any prompt. At present both failures leave a pending claim and prevent a safe retry of that attempt.

## What Changes

Reserve the delivery claim immediately before the native prompt, after session preparation succeeds. Preserve prior claims and report uncertain post-prompt failures through the existing interface.

## Capabilities

### Modified Capabilities

- `keel-agy-managed-roles`: Distinguish failed preparation from possible native prompt submission.
