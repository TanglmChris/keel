## 1. Preserve runtime and gate contracts in strict form

- [x] 1.1 Verify the runtime, gate and overlay deltas
  - Mode: diagnose-only
  - Covers:
    - D1
    - D2
  - Read:
    - openspec/specs/keel-expectation-slice-evidence-gates/spec.md
    - openspec/specs/keel-native-runtime-projection/spec.md
    - openspec/specs/keel-openspec-surface-overlay/spec.md
  - Touch:
    - none
  - Verify:
    - Strategy: evidence-first
    - Reason: Preserve the existing public behavior while changing normative prose only.
    - M1: Validate the full projected corpus with the repository-pinned OpenSpec 1.14.0 and the verified standalone OpenSpec 2.3.0 strict validators. The three selected specifications must pass both and the full corpus must improve from 31/42 to 34/42 on 2.3.0.
    - M2: Compare each revised requirement heading and every existing scenario against the baseline. Retain the same heading order and exact original scenario text. Review refusal diagnostics and user-visible output obligations in all 16 revised requirements.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:c1a0b8dbb928a43acc59a0e3610d33e008c6c1d0e479f10bf90ec5ee44109a2b (keel 5.235.0)
    - M1: The complete projected corpus passed 42/42 in pinned 1.14.0 and 34/42 in official 2.3.0, up from 31/42 on #607, with all three selected specs passing both.
    - M2: All three deltas match the projections. Every original heading and scenario compares exactly. Reviewed invalidation bounds, closure diagnostics, human and model channels, local version drift, and overlay byte preservation. Six added scenarios carry existing detail.
    - Review:
      - Status: pass
      - Acceptance check: Both validators checked the full inventory using strict mode. Original obligations remain in normative prose or scenarios.
      - Scope check: The task used read-only comparisons and a temporary projection. Only these three capabilities are selected for sync.
      - Findings: Resolved here: M1 removes 16 strict length warnings. Durable owner: https://github.com/TanglmChris/keel/issues/589 for the remaining eight capabilities and dependency remediation.
    - Blocker: none
    - Reauthorizations: Verify the projections read-only before the separate gated OpenSpec sync. No main spec had been edited under the first capsule.

## Invalidates

- None.

## Expectation Coverage

- E1: Keep the existing public contract strict-compatible without scope drift (D1, D2). Covered by: 1.1
