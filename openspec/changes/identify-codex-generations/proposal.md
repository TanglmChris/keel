## Why

When Codex keeps old managed threads, using only the role as the display name makes generations indistinguishable (#634).

## What Changes

- Name newly created threads with the role, generation and UTC creation time. For legacy handover, use a short thread identifier where generation is unavailable.
- Keep existing titles across restoration and retries. Keep identity and permissions in the registry.

## Capabilities

### Modified Capabilities

- `keel-codex-host-team` distinguishes creations visually without treating titles as identity.

## Impact

Native Codex thread creation and clean reset, plus lifecycle proofs and the team CLI guide.
