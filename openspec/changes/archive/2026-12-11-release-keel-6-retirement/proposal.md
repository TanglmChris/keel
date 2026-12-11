## Why

The approved removal of chat, shift and local coordination has landed in Keel #606. Kaiwu Flow needs a fixed official retirement package and digest before its production consumer cutover. Existing production clients continue using their approved versions and keep the normal npm default while they validate the new package.

## What Changes

- Package the breaking retirement as Keel 6.0.0-rc.1 on a dedicated release branch.
- Publish the exact npm version under `retirement` and the source as a GitHub prerelease.
- Preserve the existing release workflow and default distribution.
- Verify the published tarball and the old named lease boundary before conveying the artifact to Kaiwu.

## Capabilities

Release packaging and metadata only.

## Impact

The release has new versioned artifacts and an explicitly selected npm channel. Ordinary npm selectors remain on their current tag. Keel keeps the Node floor and dependency graph from #606. Kaiwu owns consumer deployment.
