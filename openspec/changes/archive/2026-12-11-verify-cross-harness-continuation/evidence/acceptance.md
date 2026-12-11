# Codex to AGY continuation after usage exhaustion

Run date 2026-12-11. Keel source `ba52d8939d5c6df34bda7a34afadcb1c01477e3e`. Codex 0.177.1, AGY ACP 1.5.29, Node 24.20.0, Python 3.10.12, Linux 6.8.0-138. The source Codex used only a loopback model fixture. The successor used a real AGY session in plan mode to read a temporary worktree.

Run `python3 -B <this-directory>/native-continuation.py <keel-checkout>` on a Linux test host with user/PID namespaces, pidfds and the recorded harnesses. The fixture creates and terminates its own isolated process domain. It supplies no production paths, sessions or input.

The source tool modified a tracked file without committing and staged an external action for a synthetic deployment mediator. The mediator committed that action to a separate durable receipt and closed the HTTP connection without returning the receipt. Two fresh ticks saw a live original attempt. After Codex returned typed usage exhaustion, the fixture sent a signal through the pidfd of its own private namespace init. Both pidfds had to show exit before it advanced. A read-only effect observation then matched the committed action ID and digest. A separately controlled budget slot had to become available before the controller reserved its only successor.

The first successor controller exited after AGY acknowledged and returned its result, before recording that outcome in the controller journal. Two fresh ticks, run concurrently, recovered the same result from Keel for the reserved attempt. The target read the original uncommitted file and the source receipt bytes stayed unchanged. The fixture verified that only one external action had committed and that the old process did not write after the fence.

Observed output:

```jsonl
{"old_tool_live": true, "state": "original-running"}
{"old_tool_live": true, "state": "original-running"}
{"state": "waiting-for-writer-exit"}
{"state": "waiting-for-effect-proof"}
{"state": "waiting-for-configured-budget"}
{"attempt": "handoff.a2", "state": "successor-ack-lost-at-controller"}
{"attempt": "handoff.a2", "effect": "handoff.a1:reserve", "spent": 1, "state": "verified"}
{"attempt": "handoff.a2", "effect": "handoff.a1:reserve", "spent": 1, "state": "verified"}
{"external_commits": 1, "late_writes": 0, "old_claim_unchanged": true, "source_model_requests": 2, "state": "acceptance-passed", "successor_attempts": 1}
```

The fixture script has SHA-256 `f7d82a9ba47d23998f390d4d6919fadaafd71fcc3b6bdb02fc460d6065f5b6ad`. The test supervisor stayed alive while its tick children restarted. The budget slot and external effect service are fixture controls. The production automation, host restart and native approval cases remain in #544.
