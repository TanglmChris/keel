## Context

- F1 — Keel #606 landed at 9325f2bdae20d1fb14ff3f7e9c02a2a25ae07354 after both full gates passed. It removes public chat, shifts, named leases and patrol, and preserves Git branch locks and native execution results.
- F2 — [Kaiwu #476](https://github.com/TanglmChris/kaiwu-ip/issues/476#issuecomment-7620728021) requests the official fixed package, integrity and an isolated proof that the old cpu-heavy entry cannot create a lease. The current production path remains pinned while Flow obtains its drain and writer evidence.
- F3 — Keel's existing publish workflow checks out the exact GitHub release tag on `release.published`. The manual release route publishes npm without advancing the Claude directory branch. An npm publishConfig tag sets the registry request alias. In npm 11.19 the status line reads the CLI default before loading the manifest. A SemVer prerelease keeps future 5.x stable publishing available. Basis: current publish.yml, [GitHub release events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#release) and [npm publish configuration](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#publishconfig).
- F4 — npm currently serves latest at 5.235.0 and has no 6.0.0-rc.1. The GitHub v6.0.0-rc.1 tag is also absent.

## Goals / Non-Goals

Give Flow the exact, official retirement build suitable for isolated consumption. Public adoption through the default tag and any active host change are separate decisions.

## Decisions

- D1 — Use 6.0.0-rc.1 for the removed interfaces and place it under the explicit `retirement` alias. Use a GitHub prerelease and a dedicated full-gate-verified release branch. Basis: the approved breaking retirement and the requirements in F2-F4.
- D2 — Keep the package's Node 22.20.0 floor, lock graph, and surviving public behavior. Synchronize candidate version markers and manifests. Teach the existing release readers and publisher to handle the same prerelease identifier. Basis: the preserved behavior in F1 and the approved Node floor.
- D3 — Confirm the official tarball by registry integrity and commit. Test the original and new lease paths against a private Git fixture. Notify Flow with the exact version, digest, and result. Basis: F2 and the owner's approval of post-release host verification.

## Hidden Knowledge / Assumptions

None. The npm alias, release event and version selection are explicit.

## Coupled Iteration Contract

- Coupled artifacts: npm package and lock root, CLI and installed protocol versions, plugin manifests, plugin marketplace entries, and changelog.
- Invalidation triggers: A mismatch in versioned surfaces, tag, artifact bytes, or dependency graph invalidates the candidate.
- Required regeneration: Run the repository version tool and fill the release entry. Include the npm alias in the package manifest and pass it explicitly from the tagged package to npm.
- Final assertions: The package's default engine and dependency graph stay fixed, all embedded versions match 6.0.0-rc.1, and npm explicitly selects retirement for publication. Full remote gate must pass on the exact commit before GitHub prerelease.
- Conflict authority: The merged retirement source is the behavior authority. The package alias and off-main release protect existing default consumers.
- Baseline policy: Start at the exact #606 merge, keep the default channel and default branch metadata untouched, and leave deployed hosts unchanged.

## Risks / Trade-offs

The GitHub entry triggers the existing npm publication job. Consumer handoff waits for registry tarball readback and verified integrity.

## Open Questions

None for the isolated release. Production cutover remains with Flow.
