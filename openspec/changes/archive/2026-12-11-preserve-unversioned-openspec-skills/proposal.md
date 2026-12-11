## Why

OpenSpec removes the per-release version stamp in shared project skills from 2.1 onward. A released Keel running the pinned 1.14 OpenSpec rewrote official 2.3 project skills during project init because the downgrade check found no version.

## What Changes

Use the existing downgrade check for stamped skills. Also preserve a project with an unstamped, OpenSpec-authored skill in the configured shared skills directory when the selected CLI predates the shared format. Doctor explains the observed format without inventing a release version.

## Capabilities

### Modified Capabilities

- `keel-openspec-surface-overlay`

## Impact

Project initialization and doctor for a legacy CLI encountering the later shared layout. Native explicit generation, previously supported unstamped layouts, package dependencies and user settings retain their existing behavior.
