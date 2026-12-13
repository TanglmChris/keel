# Keel Repository Project Conventions (Background & Rationale)

Detailed rationale, examples, and historical context behind the binding project conventions in [AGENTS.md](../AGENTS.md#project-conventions). Project conventions stay resident. Full execution and conditional operations follow the linked rules in the managed block. See [Full execution](keel-full-execution.md) and [conditional operations](keel-conditional-operations.md). This file preserves background anecdotes and worked examples without consuming resident rule budget.

## Follow-up Ownership & Tracking

- Deferred, actionable project follow-ups are owned by **GitHub issues** on `TanglmChris/keel`. Record the source evidence, rationale, and consequence of not doing it in the issue body. This satisfies the durable-owner requirement in `keel-expectation-slice-evidence-gates`, which never required an OpenSpec change as the owner.
- `keel/HANDOFF.md` stays a pointer-only override and never owns follow-ups, findings, or expectation state. `keel/archive/` holds historical evidence, not active follow-ups.
- Do not create a standing OpenSpec change as a follow-up store. A change directory carrying a proposal or specs without task checkboxes is inferred as actionable authoring work in perpetuity (`keel-stateless-continuity / Incomplete authoring remains actionable`), turning every session start into a false pointer.

## Memory Hygiene Examples

- **Native memory goes stale mainly because we fix things.** Every defect fix invalidates any memory that recorded that defect or its workaround, so a behavior change is not finished until the memory directory has been checked. Grep by **symptom wording**, not filename — the entries that rot are the ones in files you were not already thinking about. On 2026-07-27 four memories went stale this way in a single session, each invalidated by a fix made in that same session.
- **Keep out of memory whatever this repository can answer.** The installed version, what a gate accepts, whether a workflow exists — all derivable in seconds and guaranteed to rot. Memory earns its place only for what the repository cannot answer: why a decision was made, host and toolchain facts found by investigation, and the user's stated preferences.
- **Stamp behavioral claims with version and issue** — e.g., `"as of 5.2.2 the gate refuses X, tracked as #12"` — instead of stating them timelessly.

## Recording Task Findings in Detail

- Pick the disposition the finding actually has (see `AGENTS.md` `## Follow-up Ownership`):
  - **Fixed in this task**: write `Resolved here:` and name the `M<n>` check (or existing repo-relative path) that proves it — no issue is owed, and filing a repair as a discard misrepresents what happened.
  - **Still open**: cite the issue URL directly in the Review `Findings` entry (which covers all wrapped lines under that label). `keel gate task-complete` accepts an absolute `https://…` reference as a durable owner, a `Discard reason:` / `Discard rationale:` prefix, or any existing repo-relative path that outlives the change (`keel/archive/…`, an archived `openspec/changes/archive/…` artifact, a different live change, or a project ledger).
- A path inside the change's own directory is refused because archiving moves that directory and breaks the pointer; cite the tracker issue instead.
- In `Findings` (free prose), a path counts as a durable owner only when it follows `Durable owner:`. The same forms apply to `## Expectation Coverage` and `## Invalidates` `Durable owner:` entries. `keel/HANDOFF.md` is always refused.
- A `keel/archive/follow-ups/` note is optional — write one only when a finding needs evidence the issue body does not carry. Notes written before 5.2.4 (issue #12) record the older workaround and are kept as historical evidence.
