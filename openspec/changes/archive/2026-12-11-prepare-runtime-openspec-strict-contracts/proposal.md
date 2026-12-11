## Why

Keel #589 tracks the OpenSpec dependency upgrade. The 2.3.0 strict validator flags 16 verbose requirements across the expectation gates, runtime projection, and overlay specifications after #607. Condense only these requirements while retaining their behavioral obligations and every existing scenario.

## What Changes

Keep requirement names and scenarios, tighten requirement prose, and give detailed refusal and diagnosis obligations their own scenarios where needed.

## Capabilities

### Modified Capabilities

- `keel-expectation-slice-evidence-gates`
- `keel-native-runtime-projection`
- `keel-openspec-surface-overlay`

## Impact

Specification and change records only. The installed dependency and runtime behavior are unchanged.
