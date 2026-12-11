## 1. Make the persisted claim match the native submission boundary

- [x] 1.1 Reserve the AGY record after native preparation
  - Covers:
    - D1
    - D2
    - keel-agy-managed-roles / Delivery claims prevent duplicate turns
  - Touch:
    - src/core/agy-host.js
    - scripts/validation/agy.py
  - Verify:
    - Strategy: regression-first
    - M1: Fail native session resume and native configuration separately through the existing ACP fixture and issue the public portable delivery. Verify zero native prompts, identical registry bytes, and an unobserved portable receipt. Recover the same record with one prompt in the original session, then check no second prompt on a duplicate. Fails with: `pre-prompt failure reserved the attempt`
    - M2 (regression): Run managed AGY host and workflow scenarios. A failure after session/prompt with unproven outcome retains its original pending record and duplicate-refusal behavior, and existing refusal, resource-limit and permission cases pass.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:0e6fb91b454bbcc291ec1707ec9c5bb38611ec73a594d3f98f0442754deb0130 (keel 5.235.0)
    - M1: The public portable delivery fixture failed real boundary calls session/resume and session/set_config_option independently. In each case the registered role bytes remained identical, portable delivery was unobserved, and native prompt count was zero. Retrying the same record later produced one prompt to the original session, an available result, and an offline deduplicated acknowledgement.
    - M1.red: The existing adapter hit pre-prompt failure reserved the attempt, returning submission-unknown with a written pending claim after the injected resume failure and zero prompt calls.
    - M1.green: Both pre-prompt failures left an unobserved attempt. The original role and record delivered once after recovery. agy-workflow-result passed.
    - M2: agy-managed-host and agy-workflow-result passed, including an already sent prompt with ambiguous failure, unchanged refusal to repeat an unknown claim, and retained permission and resource-limit outcomes. The process used the existing test ACP server in isolated repositories.
    - Review:
      - Status: pass
      - Acceptance check: The RPC transcript and receipt bytes distinguish setup rejection from an uncertain prompt, with one successful attempt after recovery.
      - Scope check: The existing role lock, claim format, and read and dispatch commands stay in place. Product and fixture changes are within Touch.
      - Findings: Resolved here: M1 and M2. Durable owner: https://github.com/TanglmChris/keel/issues/544 for deployment handling and independent real-host verification.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- None.

## Expectation Coverage

- E1: A preparation failure before native dispatch is recoverable on the original attempt (D1). Covered by: 1.1
- E2: No blind replay of a recorded or possibly sent attempt (D2). Covered by: 1.1
- E3: Real deployment continuation and write admission. Durable owner: https://github.com/TanglmChris/keel/issues/544
