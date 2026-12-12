## Why

Give Flow a second retirement prerelease with native approval readback (#544) and the project-local OpenSpec initialization and dependency verification changes (#589).

## What Changes

Synchronize 6.0.0-rc.2 on a dedicated release branch, verify its exact commit, and publish through the existing opt-in retirement alias.

## Impact

The default stable release and deployment pins stay where they are. The standard source release gate precedes publication. The owner approved dependent-host acceptance for release, with real host checks following publication.
