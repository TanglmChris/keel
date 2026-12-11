## Context

- F1 — Source Codex 0.177.1 emitted a typed usage failure while a native tool descendant remained alive. The isolated acceptance driver observed that process through pidfds and later ran the same workflow commands against real AGY 1.5.29. Basis: 2026-12-11 Linux fixture run, with no production inputs or registry.
- F2 — Codex 0.177.1 retained distinct client message IDs on two identical inputs. A new read-only client could distinguish the exact user messages after app-server restart. The existing Keel relay test still returned `submission-unknown` on 0.177.1 because Keel qualified only 0.175.0. Basis: 2026-12-11 native history probe and replay of #599's archived fixture.
- F3 — The accepted #535 design owns execution coordination in Keel, keeps business acceptance in the upper workflow and prefers project-approved native capabilities. Kaiwu's existing production deployment uses a distinct E1 contract. Basis: #535 decision and #601 pinned release record.

## Decisions

- D1 — Preserve a single executable acceptance case and its outputs for all observed waits, unchanged uncommitted bytes, one external effect, charged successor budget and fresh-controller recovery without another attempt. Use an acceptance driver outside the product to hold the private Linux process capabilities. Basis: F1 and #544's practical cross-harness acceptance requirements.
- D2 — Add Codex 0.177.1 to the already qualified 0.175.0 acknowledgement recovery versions. The same original ownership, matching starting user message and no-replay conditions apply. Keep the separate E1 pin and leave unqualified versions on the existing uncertainty path. Basis: F2 and the verified-adapter requirement.
- D3 — Retain the difference between a durable execution fact, a deployment proof and business success. The fixture's paused or enabled budget slot is a test input. The fixture's process supervisor and effect endpoint are synthetic. Basis: F1, F3 and the open production acceptance under #544.

## Goals / Non-Goals

Add a concrete acceptance case and enable the existing correlated receipt contract on the newly verified native adapter. Production writer supervision, persistence across whole-host loss and deployment-specific side effects still require their own implementation and acceptance.

## Hidden Knowledge / Assumptions

None. The acceptance case keeps its process handles, temporary policies, model input and external effect inside its fixture.

## Risks / Trade-offs

The fixture deliberately restarts the coordinator after the successor acknowledgement. Its single trusted supervisor remains up. There is no claim of production safety from this run. Any future native qualification needs the same read-only history and loss controls.

## Open Questions

None for these tasks. Production lifecycle, stronger runtime budgets, normal boundary migration and native approval handling remain owned by https://github.com/TanglmChris/keel/issues/544.
