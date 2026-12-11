## Why

OpenSpec 2.3.0 installs skills globally by default in new repositories. Keel projects need the generated repository skills for their overlays. The current wrapper selects the older skills delivery option and does not select the newer project scope.

## What Changes

Select project scope for Keel's OpenSpec skill-generation subprocesses. Preserve the native CLI's precedence for an explicit scope flag passed to it and its existing-repository update behavior.

## Capabilities

### Modified Capabilities

- `keel-openspec-surface-overlay`

## Impact

Default placement of new OpenSpec skills generated through Keel. Existing dependency lock, configured workflows, system settings and native host registration stay outside the change.
