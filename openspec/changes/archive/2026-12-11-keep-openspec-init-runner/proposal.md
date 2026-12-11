## Why

Keel selects an OpenSpec runner before regenerating the project and uses its version to decide whether existing surfaces can be rewritten. With OpenSpec 1.14.0, the internal refresh also invokes the upstream version check and associated self-upgrade path. The product initializes a project through one selected runner.

## What Changes

Use upstream's update-check opt-out for the child commands driven by `keel --init`. Leave a caller's explicit OpenSpec command and update preferences available.

## Capabilities

### Modified Capabilities

- `keel-openspec-surface-overlay`: Keep automatic initialization on the selected OpenSpec runner.
