## Why

Keel counts changed files and lines as mandatory Full triggers. This sends ordinary work such as a mechanical edit across several files through OpenSpec independently of its effect. #535 approved Lite as the default for ordinary risks, and #544 owns the implementation.

## What Changes

- Route ordinary, reversible, locally verifiable work to Lite without requiring OpenSpec materials. Use size and module spread to prompt review of actual impact.
- Retain streamlined Full routing for high-risk work and explicit requests, project declarations, and active-task contracts.
- Carry the routing rule through the shipped bootstrap, the repository protocol and both README languages. Verify the rule from a disposable initialized consumer and check the existing context and doctor behavior.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `keel-full-lite-routing` — risk-led default and precedence for active tasks.

## Impact

Installed instructions, Keel's source protocol, project config guidance and validation. This increment changes the general routing policy. Existing CLI commands, gate contracts, user config keys, and recovery behavior retain their implementations. #544 continues to own runtime recovery and harness acceptance.
