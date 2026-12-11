## 1. Verify the real recovery sequence

- [x] 1.1 Preserve the native cross-harness acceptance case
  - Mode: diagnose-only
  - Covers:
    - D1
    - D3
    - F1
    - F3
  - Touch:
    - none
  - Verify:
    - Strategy: evidence-first
    - Reason: This acceptance driver exercises existing public behavior in a disposable environment.
    - M1: Run the isolated native fixture. Confirm two running ticks do not act, then require typed exhaustion, actual writer exit, recovered external effect, available budget, and exactly one successor surviving a coordinator restart and concurrent ticks. Record host versions, limits and output beside the reproducible program.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:400af7bb661e67518bc18da8f354be86fb94b15c97e17214594f43ed28a85cba (keel 5.234.2)
    - M1: artifact openspec/changes/verify-cross-harness-continuation/evidence/acceptance.md sha256:5f6781b8399124d277d25969071c0f349fea130feec4878f8410468457ad386e
    - Review:
      - Status: pass
      - Acceptance check: Real native Codex and AGY, verified exit of the private source and tool, stable Git/checkpoint and source receipt bytes, one external commit and one successor despite coordinator interruption.
      - Scope check: Only the selected change and evidence were written. Execution used temporary paths and a synthetic deployment supervisor and effect endpoint.
      - Findings: Durable owner: https://github.com/TanglmChris/keel/issues/544 owns production supervision, budget enforcement, native approvals, normal boundary migration and full lifecycle acceptance.
    - Blocker: none
    - Reauthorizations: none

## 2. Qualify Codex 0.177.1

- [x] 2.1 Recover the accepted original attempt on the current verified version
  - Covers:
    - D2
    - F2
  - Touch:
    - src/core/codex-host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: regression-first
    - M1: Reuse #599's native reconciliation fixture with real Codex 0.177.1. Drop the original reply, restart the native endpoint and confirm original result, exact saved turn, offline confirmation and one original provider request. Fails with: `native acknowledgement could not be recovered`
    - M2 (regression): Run codex-managed-host for the existing 0.175.0 and E1 qualification controls, and docs-zh-match-english.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:bc845243f3ce7fda4b3a0d5b070f6029d7d93e8b5dd1ac668215556839c60b98 (keel 5.234.2)
    - M1: Ran the archived native reconciliation fixture on Codex 0.177.1 with a real app-server and the same lost response injection. Also ran direct read-only history controls before and after restarting the app-server for two identical texts with different native client message IDs.
    - M1.red: native acknowledgement could not be recovered. The native original finished, but the result command returned unknown/submission-unknown after restart on 0.177.1.
    - M1.green: The loss fixture recovered the original turn and result after restart, kept original bytes on the read, and confirmed offline after saving the acknowledgement. One native input and one provider request.
    - M2: codex-managed-host and docs-zh-match-english passed on the verified patch. The separate E1 pin and existing 0.175.0 fixture checks still pass.
    - Review:
      - Status: pass
      - Acceptance check: The native restart test proves that 0.177.1 exposes the original correlated result without replay. The existing stand-in controls cover legacy and E1 boundaries.
      - Scope check: Exactly the selected adapter and the two version descriptions changed.
      - Findings: Resolved here: M1 confirms restart-safe acknowledgement on 0.177.1. Durable owner: https://github.com/TanglmChris/keel/issues/544 owns supported production continuation and live deployment validation.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "On Codex 0.175.0, the result command can find a newly" — docs/cli-team.md. Updated by: 2.1
- I2: "Codex 0.175.0 的新执行即使丢失原生响应" — docs/cli-team.zh-CN.md. Updated by: 2.1

## Expectation Coverage

- E1: Preserve the real automatic handoff fixture and delimit its deployment assumptions (D1, D3). Covered by: 1.1
- E2: Qualify current compatible native history while preserving the original admission contract (D2). Covered by: 2.1
- E3: Real deployment admission, full lifecycle policy and migration. Durable owner: https://github.com/TanglmChris/keel/issues/544
