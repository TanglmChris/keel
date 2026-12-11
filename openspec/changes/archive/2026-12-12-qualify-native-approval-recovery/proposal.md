## Why

A workflow observing a pending Codex approval needs to know whether a disconnected approval client can recover the original prompt. A lost listener and a restarted app-server have different native outcomes.

## What Changes

Record both native outcomes against the published CLI and document how to inspect the original attempt and recover its still-live approval through a native client.

## Capabilities

### Modified Capabilities

- `keel-portable-task-execution`: Define what the original portable approval read can establish after disconnection and process restart.
