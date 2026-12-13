# Conditional operations in the Keel repository

## Before using an external CLI
- External model CLIs (agy, codex, dsh, and others) run under the same gates, and the host's write guard does not reach them. `keel agents brief <name>` compiles their brief from the selected task and prints the command; it refuses an agent that `external_agents:` in `keel/config.yaml` does not allow, a Read or Touch path its `egress_deny` names, and any write-capable run in the session's own checkout. Keel launches nothing, and whether to call one stays the model's choice; `keel agents <name>` shows dated facts and pitfalls on demand.
- Keel carries a declared capability tier and never a model name: it neither selects a model nor can observe which one ran, and a tier is declared rather than inferred from a task's size.

## Before configuring delivery
- Target command surface differs by runtime only in where skills live: Keel runs OpenSpec with `delivery: skills` whatever the user's global setting (#406) — Claude under `.claude/skills/openspec-*`, Codex and AGY under `.agents/skills/openspec-*` (OpenSpec 1.13+; Keel pins 1.14), OpenCode under `.opencode/skills/openspec-*`. Legacy OpenSpec 1.6 repos keep Codex prompts under `CODEX_HOME/prompts`, and stale `both`-delivery command files are removed by `keel --init`.
- Target automation is capability-probed, not assumed by target name. Unverified activation, trust, version, blocking, or native projection remains `manual`; `keel project` creates only one-way views from OpenSpec.

## Unattended runs
- An unattended run starts only from work admitted by `triage:` in `keel/config.yaml` (a label or an issue number under `issues:`; the unit is one issue). Evaluate with `keel triage --labels <labels> --issue <n>` passing what `gh` returned (at least one required; Keel never fetches issues, and admission comes from that declaration and never from a precedent). An unreadable `triage:` block admits nothing and names the failed entry.
- Admission answers only "may this begin"; alignment, gates, write guard, and Review behave identically afterward.
- An unattended run may triage, author, implement, verify, push where `authorize:` permits, and open a pull request. It may not merge one; no Keel declaration authorizes merging. `merge:` in `keel/config.yaml` (`human` or `repository:<check>`) describes the repository's own merge rule and grants the agent nothing; `keel context` reports it.
- Stopping at a material decision is the designed boundary rather than a failure; report where the run stopped and why without widening triage policy.
- Keel schedules nothing (`/loop`, cron, CI belong to the host).

## preflight
- Do not install automatically without explicit user approval.
- If official OpenSpec instructions or Keel protocol files are missing for Full-mode work, ask the user to run `keel --init --target <target>` before creating Full-mode artifacts; Keel carries the OpenSpec CLI dependency, so do not ask for a separate OpenSpec install unless the Keel package dependencies are broken.
- If this repo is missing or partially missing the v6.0.0 protocol, prompt before install and suggest `keel --init --target <target>`.
