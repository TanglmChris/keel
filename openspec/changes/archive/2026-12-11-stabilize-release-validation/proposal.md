## Why

Two independent validation scenarios can reject a working release candidate. A version-bearing checkout path changes the OpenSpec check's interpretation, and the detached shift waiter can still write when fixture teardown begins.

## What Changes

- #587 reads the answering and pinned versions from the doctor line's version fields and checks the same behavior from a version-bearing checkout.
- #588 waits for the fixture's own detached writer before deleting the temporary repository. It preserves the checks for scheduled starts and clear-triggered wake.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. These changes repair validation of existing contracts.

## Impact

The release validation scenarios change. Public commands, installed dependencies, and release metadata retain their current behavior.
