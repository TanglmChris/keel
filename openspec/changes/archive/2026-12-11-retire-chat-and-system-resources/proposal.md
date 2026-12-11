## Why
The owner chose to retire Keel chat and system resource management. Kaiwu #601 is taking ownership of business dispatch and status, and Keel can keep the smaller contract for managed execution.

## What Changes
- **BREAKING** Retire local named resource leases and host disk/quota patrol.
- **BREAKING** Retire the session shift queue and its automatic restart. Retain host-native recovery by original execution identity.
- **BREAKING** Retire chat and its mail alias, Slack bridge, prompt notices, chat-driven dispatch and chat notifications. Keep stored history and existing workflow attempt records intact.
- Keep Git branch sync locking, native per-role ownership, and explicit dispatch with a stable attempt ID, receipt, observation and result.
- Reduce default workflow overhead in a later #544 slice after the retirement behavior is verified.

## Capabilities
- Modified: `keel-resource-lock` keeps remote branch synchronization.
- Modified: `keel-coordinator-patrol` drops machine resource monitoring.
- Modified: chat, host, shift and projection contracts drop retired behavior.

## Impact
The CLI, plugins, generated protocol, tests, and consumer migration guidance change together before release. Kaiwu owns its deployment and business workflow.
