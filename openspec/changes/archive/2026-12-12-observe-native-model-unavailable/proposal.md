## Why

A portable workflow needs to identify a confirmed failure caused by an unavailable model when deciding whether an already configured candidate can continue. The original Codex turn can provide that typed fact.

## What Changes

Expose `model-unavailable` as the reason for a verified failed Codex attempt whose native error is `modelNotFound`. Preserve original delivery and generic failure evidence and leave model selection to the workflow.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: Distinguish an unavailable model from a generic failed attempt.
