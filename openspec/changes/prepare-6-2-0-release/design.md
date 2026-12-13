## Context

- F1 — The release tag v6.1.0 points to cf7b2425. Merged main 257bbb4c includes the #628 CLI, other workflow improvements and independent hooks 1.2.0.
- F2 — On real isolated Codex 0.173.0, adoption preserved a qualifying built-in policy and the original E1 result. Both the old generation and the old qualification were rejected for new delivery.
- F3 — With the existing E1 restricted permissions profile, otherwise identical source and successor reach preview and confirmation then fails with policy drift. The equality check is followed by a legacy workspace-write/on-request predicate even for a separately approved registration.

## Decisions

- D1 — For doctor and explicit adoption, accept a verified, previously registered native policy only when the actual native policy exactly matches its recorded fields. Recheck source and target before activation. Keep the legacy standard-policy envelope and existing reset and retire boundaries.
- D2 — Reproduce the restricted policy in the real 0.173.0 loopback fixture with its own profile, worktree and one writable directory. Verify acknowledgement, original result, no replay, rejection of stale generation or qualification and new delivery only after separately qualifying the successor.
- D3 — Prepare one stable 6.2.0 candidate from merged main with synchronized version markers, release notes, fixed dependency and Node floor, and reviewed hooks 1.2.0. Keep the draft PR for the maintainer's release decision. A candidate package and isolated test do not approve production operations.

## Coupled Iteration Contract

- Coupled artifacts: Root package and shrinkwrap, native and marketplace manifests, validation version pins, managed protocol markers, release notes and packaged CLI.
- Invalidation triggers: A differing version stamp, dependency graph, Node floor, native hook manifest or packaged behavior invalidates the candidate.
- Required regeneration: Run the repository version tool, complete the version entry, test the repository and install the exact candidate package offline.
- Final assertions: Report 6.2.0 on aligned CLI and protocol surfaces. Keep OpenSpec 1.14.0, current Node floor, stable registry route and independent hooks 1.2.0. The installed package passes native adoption verification.
- Conflict authority: The maintainer approved preparing 6.2.0 and reserved the publication trigger. Preserve original registered policies and review gates.
- Baseline policy: Compare dependency and workflow changes against merged main 257bbb4c. Keep the published 6.1.0 tag and production endpoints independent of the candidate.
