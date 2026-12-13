---
name: review-checklist
description: Run the current agent's thin semantic consistency review after shared Keel Core gates and before task completion, sync, archive, or meaningful handoff.
user-invocable: false
---

# review-checklist

Use this thin Keel consistency gate only at completion gates. Review completed `openspec-apply-change` groups, proposed `openspec-sync-specs` and `openspec-archive-change`, meaningful handoffs and delivery reports with findings, risks, follow-ups or out-of-scope needs.

## Context to read

Use the current proposal, design, specs, tasks, diff and command evidence. Refresh changed or uncertain inputs. Read keel/HANDOFF.md only for an override. Keep evidence details and ownership in durable records.

## Gate and judgment

Confirm the relevant `keel gate task-start`, `task-complete` or `change-close` result is pass before declaring completion. Gates check deterministic structure. Contract drift requires explicit reauthorization in authoring.

- Check intent, design and risks. Require observable proof through the public interface, not build-only or shape-only results, even for evidence-first tasks. Reject unrelated checks. `behavior` allows either test order. Reject bypasses of regression-first for defects, equivalence, hardware, safety, permissions or explicit user and domain rules.
- Diagnostics must name the actual cause. One message for two distinct failures can misdirect the reader. Check both branches.
- For red-green tasks sharing Touch, check whether one behavior was split across tasks. Was the first solution wrong, or did the second task have no genuine red?
- Inspect unattributed paths yourself. A missing guard baseline leaves scope unverified. Previously dirty files stay unattributed only while unchanged.
- Each critical expectation needs behavior evidence, a durable owner or an explicit discard reason. Check D/F/A/Q references against their basis and resolution owner. Return unresolved authority to OpenSpec authoring.

## Semantic Review

In tasks.md record `Status` (pass only when ready), `Acceptance check` explaining proof, `Scope check` with any explicit comparison base, and `Findings`. Use none or the true disposition for each finding.

- `Resolved here:` names this task's check or existing repository path proving the fix.
- `Durable owner:` names an absolute HTTPS reference or existing repository path that outlives this change. It must already carry the content when it is cited. Verify it then. This is not a deterministic gate check.
- `Discard reason:` explains deliberate exclusion.

## Conditional checks

Read the relevant sections of conditional-checks.md for Coupling: required, a matching lens, a new or materially expanded dedicated skill, or accepted native plan-mode input.

## Output

Report pass, return-to-work, create-owner-first or escalate. Keep scope fixed and Review in the task record.
