## Context

- F1 — Codex App Server documents `thread/read` as a subscription-free read. Native clients can attach to an existing thread with `thread/resume`. See [the upstream interface](https://developers.openai.com/codex/app-server/).
- F2 — The pinned Keel npm prerelease 6.0.0-rc.4 and real Codex 0.177.1 were exercised in a read-only-home, network-isolated Linux fixture. A private Unix app-server and loopback provider created exactly one attempt per arm. The initial command required approval and targeted a temporary marker. The only answer sent was a native decline. The tool never executed.
- F3 — In the recorded cases, the approaching or replacement native listener received the exact request while the same app-server lived. A forced restart of that private app-server restored the original turn as interrupted, with zero replayed approval requests. The portable read retained acknowledgement and no final result.

## Decisions

- D1 — Keep portable result reads subscription-free. Document the original host's recovery path for still-live approvals and its observed process-restart outcome. Use native scope and decisions without forwarding or automatically issuing input.
- D2 — Keep the original receipt after either interruption. A missing request, terminal turn or empty background inventory does not establish write authority, external effects or a replacement attempt.

## Expectation alignment

The existing #544 read-only and ownership boundaries apply. This qualifies the observed Codex path. Real production activation and ownership remain with the deployment.
