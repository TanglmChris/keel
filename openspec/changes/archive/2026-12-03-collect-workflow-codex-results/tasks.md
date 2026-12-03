# Tasks

## 1. Workflow-owned attempts on managed Codex

- [x] 1.1 Enroll an external attempt for result observation at delivery
  - Covers:
    - keel-portable-task-execution / Opt in to a workflow result when delivering an owned Codex attempt / Direct workflow delivery needs no chat assignment
    - keel-portable-task-execution / Opt in to a workflow result when delivering an owned Codex attempt / An existing delivery cannot be retroactively enrolled
    - D1, F1
  - Touch:
    - src/core/codex-host.js
    - scripts/test_codex_host.js
  - Verify:
    - Strategy: vertical-tdd
    - M1: `node --test --test-name-pattern='workflow result delivery' scripts/test_codex_host.js` uses public delivery and status without a chat todo, verifies one original native prompt and attempt-specific instructions, and refuses retroactive enrollment and uncertain submission without starting a second turn or writing chat records.
    - M2 (regression): `python3 -B scripts/validate_plugin.py --scenario codex-managed-host` preserves legacy and non-opt-in delivery and result paths.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:10b81140292d80140c0bc7cbf1e92fda50d03d225fb9364f2d7d7e091a610c8c (keel 5.234.0)
    - M1: Public delivery to the registered thread sent the external attempt ID and final-answer instructions without a chat todo or cursor. The retry kept the original turn, legacy and chat enrollment were refused, and the pending unknown receipt survived a refused retry.
    - M1.red: Exit 1. The focused workflow delivery test reached the CLI, which rejected the unimplemented flag with `Unknown argument --expect-result`.
    - M1.green: Exit 0. The focused workflow result delivery test passed on a temporary repository and simulated Codex endpoint.
    - M2: Exit 0, `codex-managed-host scenario passed (stand-in WebSocket; native hook payload policy).`
    - Review:
      - Status: pass
      - Acceptance check: The new test verifies both delivery and status through the CLI and counts native turn starts for enrollment, duplicate, and refusal cases. The stand-in checks the actual prompt and original thread.
      - Scope check: The product diff touches only src/core/codex-host.js and scripts/test_codex_host.js. The existing chat result source retains its behavior.
      - Findings: none.
    - Blocker: none
    - Reauthorizations: none

- [x] 1.2 Read the verified result from the original attempt
  - Covers:
    - keel-portable-task-execution / Read only the result of the original workflow attempt / The original owned turn has a matching result
    - keel-portable-task-execution / Read only the result of the original workflow attempt / Native completion, result availability, and reachability remain distinct
    - keel-portable-task-execution / Read only the result of the original workflow attempt / Unrelated and stale executions cannot provide a result
    - keel-portable-task-execution / Read only the result of the original workflow attempt / Existing chat result retrieval remains available
    - D2, D3, D4, F2
  - Touch:
    - bin/keel.js
    - src/core/codex-host.js
    - src/core/managed-task-result.js
    - scripts/test_codex_host.js
    - docs/cli-team.md
    - docs/cli-team.zh-CN.md
  - Verify:
    - Strategy: vertical-tdd
    - M1: `node --test --test-name-pattern='workflow result read' scripts/test_codex_host.js` exercises the public result command with a matching completed turn, running turn, invalid final answer, failed turn, unacknowledged submission, and offline endpoint. Verify original identity, repeatability, typed reasons, and absence of text on unsuccessful reads.
    - M2: `node --test --test-name-pattern='workflow result ownership' scripts/test_codex_host.js` refuses plain, legacy, mismatched turn and attempt, competing host, and changed generation cases. Change ownership while the fixture holds the final-item response and prove the original text is withheld. Assert no native start, resume, or chat and receipt writes in each read.
    - M3 (regression): `python3 -B scripts/validate_plugin.py --scenario codex-managed-host --scenario chat-archive --scenario readme-states-the-cli` preserves original chat result and archive retrieval and checks the available CLI documentation.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:b526db506ab0f16e017331a6773abd4450dce8a248566ba20fd3cb1da04ad2e6 (keel 5.234.0)
    - M1: Public result reads preserve the original receipt and distinguish running, available, invalid or missing final answer, failure, unacknowledged submission, and endpoint loss. Real Codex CLI 0.173.0 also read a fixed Git blob and returned its SHA-256 from the original turn using two loopback provider requests. No chat group or cursor was created. After disconnect, the original receipt survived and result observation returned unknown.
    - M1.red: Exit 1. The focused result test reached the CLI, which printed the managed Codex usage without a result action.
    - M1.green: Exit 0. The focused workflow result read test passed and repeat reads returned identical original-turn data.
    - M2: Public reads refuse plain and legacy claims, mismatched turn and attempt identities, competing host registration, and changed endpoint generation. The test changes generation while the final-item RPC is held, then checks that no text, native start or resume, new chat record, cursor, or receipt write results from the read.
    - M2.red: Exit 1. The test received `available` with the fixture's text after its endpoint generation changed during the read.
    - M2.green: Exit 0. The ownership test returned `unknown` with `ownership-unverified` in the raced read. All three workflow result tests passed together.
    - M3: Exit 0. The managed Codex host, chat archive, and README consistency scenarios passed. The global help lists the result entry point and the team runbooks document the delivery opt-in.
    - Review:
      - Status: pass
      - Acceptance check: M1 checks the exact observed turn and typed outcomes. M2 verifies refusal and read-only behavior at the native boundary, including a delayed result after ownership changes. M3 retains the original chat collection and archive paths.
      - Scope check: The implementation and test diff touches the six declared product paths. This change's evidence and task checkboxes are its record layer.
      - Findings: Durable owner: https://github.com/TanglmChris/keel/issues/544 — cross-adapter observation and automatic recovery still require their own verification.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "keel codex status|start|deliver|handover|drain|recover" — the public managed-Codex command list in `bin/keel.js`. Updated by: 1.2.

## Expectation Coverage

- E1: A workflow can enroll an attempt without a chat record and retain the original receipt on repeat or uncertain delivery (D1). Covered by: 1.1.
- E2: Read-only result observation returns native evidence for the exact opted-in attempt and separates result availability from turn completion and unknown observations (D2, D4). Covered by: 1.2.
- E3: Original identity and ownership remain authoritative across role, endpoint, and concurrent changes (D3). Covered by: 1.2.
- E4: Legacy chat result collection and archive history remain retrievable (F2). Covered by: 1.2.
