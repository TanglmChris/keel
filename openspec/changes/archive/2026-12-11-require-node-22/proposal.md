## Why

The owner approved Node 22.20 as the Keel minimum and ending Node 20 support. The OpenSpec upgrade that motivated the decision exposed a separate upstream npm advisory in #589.

## What Changes

- **BREAKING** Require Node.js 22.20.0 or newer at the Keel CLI and in package metadata, documentation, CI and release tooling.
- Run all regular scenarios together at the new floor, including the bridge scenarios formerly repeated after the Node 20 run.

## Capabilities

### Modified Capabilities

- `keel-release-artifact` — runtime support floor and early CLI diagnostic.

## Impact

The official npm package advertises the new runtime. Tool dependencies remain pinned until the separate #589 upgrade is verified.
