## 1. Publish risk-based workflow routing

- [x] 1.1 Carry the Lite default and Full boundaries to fresh agents
  - Covers:
    - D1
    - D2
    - D3
    - F1
    - F2
    - F3
    - keel-full-lite-routing / The routing rule reaches the agent that makes the decision
  - Touch:
    - AGENTS.md
    - assets/bootstrap/AGENTS.md
    - README.md
    - README.zh-CN.md
    - keel/config.yaml
    - scripts/validation/selfcheck.py
  - Verify:
    - Strategy: regression-first
    - M1: Run `python3 scripts/validate_plugin.py --scenario the-routing-rule-reaches-the-decision`. Initialize an isolated consumer and check the installed one-line policy states the Lite default, high-risk Full cases, advisory size, path rules and selected-task precedence. Check the existing context and doctor path behavior and both resident budgets. Fails with: `installed bootstrap lacks the risk-based rule`
    - M2 (regression): Run `python3 scripts/validate_plugin.py --scenario task-capsule --scenario task-contract-core --scenario docs-zh-match-english --scenario surfaces-agree-with-code`. Review both README examples and the source protocol against the installed rule.
  - Evidence:
    - Contract: keel-task-capsule/v1 sha256:bc8720f0bdca3c64527463a1badfa263a4216b500f85e9c39cff623b4f0004c0 (keel 5.234.2)
    - M1: The public routing scenario verified the instruction in an isolated Codex consumer initialized by Keel. It also checked declared, absent and malformed project paths through context and doctor, and the resident line and byte budgets.
    - M1.red: installed bootstrap lacks the risk-based rule. The installed block still forced Full for more than three files or 100 lines.
    - M1.green: the-routing-rule-reaches-the-decision scenario passed after the risk rule kept the existing Full-before-Lite topic order. The shipped bootstrap is 1695 bytes including its outer newline.
    - M2: task-capsule, task-contract-core, docs-zh-match-english and surfaces-agree-with-code passed. Both READMEs use the same reversible rename and append-only schema examples. The source protocol keeps the hardware escalation and task contract language.
    - Review:
      - Status: pass
      - Acceptance check: The installed instruction explicitly defaults to Lite for ordinary changes, permits diff size to guide review only, lists material Full cases, and names selected contracts and project paths. Existing path diagnostics and task gates passed. The test proves the instruction reaches agents and the gate behavior is preserved.
      - Scope check: The six changed product and validation files match Touch. Only the change record was edited alongside them. No gate, installer, dependency or runtime adapter code was changed.
      - Findings: Resolved here: M1 covers the new wording and existing resident limits. Durable owner: https://github.com/TanglmChris/keel/issues/544 tracks the remaining portable workflow and recovery acceptance.
    - Blocker: none
    - Reauthorizations: none

## Invalidates

- I1: "changes over 3 files or 100 lines" — source `AGENTS.md` and installed `assets/bootstrap/AGENTS.md`. Updated by: 1.1
- I2: "or anything over ~3 files / 100 lines" / "或超过约 3 个文件 / 100 行的改动" — English and Chinese README routing sections. Updated by: 1.1
- I3: "Its risk does track diff size" — configuration routing comments in `keel/config.yaml`. Updated by: 1.1
- I4: "the block must carry the size heuristic it is correcting" — installed-policy assertion in `scripts/validation/selfcheck.py`. Updated by: 1.1
- I5: "the size heuristic that separates them" — active routing spec. Updated by: 1.1 through the delta sync.

## Expectation Coverage

- E1: Ordinary, reversible, locally verifiable work can use Lite without a size cut-off (D1). Covered by: 1.1
- E2: High risks and project routing overrides continue to reach Full (D2). Covered by: 1.1
- E3: In-flight tasks continue on the selected contract and gates (D3). Covered by: 1.1
