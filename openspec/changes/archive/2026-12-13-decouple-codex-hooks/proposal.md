## Why

Codex 0.177.3 checks the installed plugin tree before executing a hook. Keel rc.5 and rc.6 shipped identical hooks but the three version manifests changed the approved tree hash. Each matched shell call can then report an approval failure.

## What Changes

- Separate Codex hook delivery from the existing Keel skills plugin and product version.
- Keep both native checks and make the initial transition visible. Leave approvals to Codex and its owner.
- Verify the installation and future upgrade using isolated native inventories.

## Capabilities

### New Capabilities

### Modified Capabilities

- keel-native-plugin-package: independent Codex hook identity and safe updates.

## Impact

Codex marketplace, plugin manifests, executable hook packaging, updater, documentation and acceptance tests. No change to Claude or AGY behavior, write permissions, production sessions or personal hook trust.
