## Why

Ship the two verified increments for Keel initialization (#589) and AGY recovery before native dispatch (#544) in one retirement prerelease.

## What Changes

Synchronize the package, manifests and protocol at 6.0.0-rc.3 and use the established opt-in retirement publish route.

## Impact

Keep the currently published stable distribution while delivering the fixed prerelease artifact to Flow. Run the candidate's normal source gates. The owner approved dependent-host acceptance for publication and real-host checks afterward.
