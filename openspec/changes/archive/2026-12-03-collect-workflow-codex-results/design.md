## Context

F1 — The no-chat fixture on `96025226` delivered and observed a managed Codex turn under a caller ID, deduplicated delivery, and retained the original receipt across endpoint loss. Calling `turn/start` directly on the fixture endpoint produced a native ID without a Keel receipt. Basis is the isolated CLI replay and the current `deliveryReceipt` implementation in `src/core/codex-host.js`.

F2 — `keel chat show --collect` verifies the exact completed Codex turn and validates its final envelope. Its enrollment and read checks require an active chat todo. Basis is `src/core/managed-task-result.js`, `collectTaskResult` in `src/core/codex-host.js`, and the existing managed-host test.

## Goals / Non-Goals

- Deliver a result-bearing attempt and read the result through public Keel commands using a workflow's attempt ID and the existing managed role.
- Keep the original native execution and observed result traceable. Preserve chat-backed attempts and readers.
- Leave workflow scheduling, result persistence, acceptance, endpoint ownership changes, and new adapter support with their existing owners. Broader execution recovery stays in [#544](https://github.com/TanglmChris/keel/issues/544).

## Decisions

- D1 — Apply `--expect-result` only to direct `deliver` for a new external attempt under an existing managed role. The result-bearing instruction names the external `attemptId`. Persist an additive workflow result source using the exact thread and endpoint generation on the existing pending claim before the native turn starts. Existing opted-in duplicates keep their saved receipt. Existing plain deliveries, chat record IDs, unknown claims, and historical receipts cannot be upgraded by another request. Basis is the existing pending-before-RPC and immutable-receipt guarantees.
- D2 — Add `keel codex result --role <role> --record <attempt-id> --json` as an explicit read. Include the existing receipt fields `role`, `record`, `state`, `thread`, and `turn` alongside `resultObservation`. An available result contains `text` only after exact-turn and final-envelope validation. Reuse the existing native turn lookup and final-answer inspection with the appropriate identity field for each caller. The workflow retains the accepted result, so the new command writes neither a result cache nor a task transition. Basis is the responsibility split in #544 and the required distinction between receipt, result, and acceptance.
- D3 — Before reading native data, validate the opted-in receipt and the managed role's current unique worktree binding, endpoint generation, and competing-host status. Require no handover or migration in progress. Use the saved original thread and turn, verify native cwd, and recheck ownership before returning text. Fail closed if the role binding, generation, identity, or competing registration changes. Legacy chat collection retains its own authorization and writes. Basis is the current result ownership rule and the shared registration contract.
- D4 — A result read maps evidence to these observable pairs. Errors in request syntax retain the CLI's normal failure behavior. A well-formed query with missing evidence returns a typed JSON observation with any known receipt. Receipt `state` keeps its present meaning. Basis is the existing distinction between an acknowledged receipt and an observed original turn.

| Result observation | Reason | Evidence |
| --- | --- | --- |
| `available` | omitted | Verified completion and matching final answer |
| `pending` | `turn-in-progress` | Exact native turn is running |
| `unavailable` | `no-result-enabled-receipt` | No opted-in claim for this attempt |
| `unavailable` | `no-valid-final-result` | Completed turn, final item read successfully, matching envelope absent |
| `unavailable` | `turn-failed` | Exact turn failed or was interrupted |
| `unknown` | `submission-unknown` | Opted-in submission has no acknowledgement |
| `unknown` | `observation-unavailable` | Native endpoint or read unavailable, including exhausted bounds |
| `unknown` | `ownership-unverified` | Local ownership cannot be proved or changes during the read |

## Hidden Knowledge / Assumptions

None.

## Risks / Trade-offs

The opt-in marker is additive. Earlier readers can still read the normal delivery acknowledgement. After rollback the caller keeps any result it already accepted and can still inspect the original delivery receipt. Native unreachability leaves a result read unknown even when the receipt survives. New workflow attempts should use a namespace distinct from chat IDs, and the original claim stays tied to its generation. The result read supplies no writer release or retry authority.

## Open Questions

None for this slice. Direct native receipt adoption and verification against a second real adapter remain with [#544](https://github.com/TanglmChris/keel/issues/544).
