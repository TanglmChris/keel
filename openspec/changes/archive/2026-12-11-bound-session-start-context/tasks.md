## 1. Keep the startup projection within its host window

- [x] 1.1 Defer the local-only inventory and diagnose each subprocess failure
  - Covers:
    - D1
    - D2
    - D3
    - F1
    - keel-native-runtime-projection / SessionStart prioritizes context within a shared CLI budget
    - keel-stateless-continuity / Context warns when work exists only on this machine
  - Touch:
    - src/core/context.js
    - plugins/keel/scripts/session-start.js
    - scripts/validation/sync.py
    - scripts/validation/hosts.py
  - Verify:
    - Strategy: regression-first
    - M1: Extend context-warns-local-only with linked worktrees and run the public hook using real Git. Verify the default CLI still counts local branches and stashes and the startup projection reports the same next action with only the current worktree Git status. Fails with: `startup scanned the repository inventory`
    - M2: Run native-plugin-session-start with separate timeout, version-and-context shared-budget, nonzero exit and empty output cases. Check both host envelopes and avoid leaking subprocess output. Fails with: `startup failure diagnostics`
    - M3: Compare the previous shared hook against the fixed hook in the same large local repository, recording elapsed time and the displayed status and next action. Fails with: `failed or timed out`
    - M4 (regression): Run context-lock-next-action, native-plugin-version-drift, and assertion-shape-count to preserve lock and host/version reporting.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:8e642d255fc0a485ad4cb21e2734b101c42180c1bbbdfcfb8b5d8428bfd5bfcd (keel 5.234.2)
    - M1: A real linked Git fixture compares full context and the shipped SessionStart hook. Full context retains local branches and stash counts. The hook performs only the current worktree status and displays the same context and next action.
    - M1.red: startup scanned the repository inventory. The old hook performed three Git status invocations where the startup path should perform one.
    - M1.green: context-warns-local-only passed with one hook Git status, zero stash reads and the original status and next action.
    - M2: The public hook cleanly distinguishes no output, nonzero exit, shared-budget exhaustion and a local context timeout. Both human-visible and model-facing channels carry the reason, without private subprocess stderr.
    - M2.red: startup failure diagnostics. The old hook hid exit code 23 behind failed or timed out.
    - M2.green: native-plugin-session-start passed the separate and shared-budget cases, and existing panel and malformed JSON checks.
    - M3: Ran the shipping hook scripts with each source CLI on the same 136-worktree repository and Codex startup payload. The test was offline and read-only.
    - M3.red: failed or timed out at 8.200 seconds using the unmodified startup route.
    - M3.green: the fixed hook took 8.119 seconds, returned the expected ambiguous projection, and gave the explicit owner-selection next step. It omitted the separate inventory. The reference explicit projection reported the same status and no selection.
    - M4: context-lock-next-action, runtime-version-drift (registry name of the version drift check), and assertion-shape-count passed. The shape count remained 74 sites.
    - Review:
      - Status: pass
      - Acceptance check: Public hook evidence covers an actual large repository, unchanged task determination, precise failure categories and a shared deadline.
      - Scope check: The implementation and checks changed only the four Touch files. Real-host timing was collected without writes using a read-only Git invocation.
      - Findings: Resolved here: M1 removes the selection-neutral scan from startup. M2 and M3 prove the bounded diagnostics and actual projection.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "failed or timed out" — plugins/keel/scripts/session-start.js and scripts/validation/hosts.py. Updated by: 1.1
- I2: "`keel context` MUST add one warning" — openspec/specs/keel-stateless-continuity/spec.md. Updated by: the synchronized delta of 1.1.

## Expectation Coverage

- E1: Preserve the returned task and authority while deferring the selection-neutral inventory (D1). Covered by: 1.1
- E2: Share the shorter deadline across startup probes (D2). Covered by: 1.1
- E3: Return distinct bounded operational diagnostics (D3). Covered by: 1.1
