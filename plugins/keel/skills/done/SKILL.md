---
name: done
description: Complete an OpenSpec task under Keel's gate by recording evidence and review, then running task-complete. Use when explicitly invoked by the user to complete a started task.
user-invocable: false
disable-model-invocation: true
---

# done

Run only when explicitly invoked by the user. Complete the task this session started; the mechanism is `keel gate task-complete`, and this skill only orders the steps.

## 1. Record what was run

In the task's Evidence in `tasks.md`, write each `M<n>` check's result as the command printed it, and, for a red-green strategy, its `.red` and `.green` lines. Write only what a command produced in this session; a result you did not see is not evidence.

## 2. Review

Run the `review-checklist` skill, then fill the task's Review: `Status`, `Acceptance check`, `Scope check`, and `Findings`, each finding with the disposition it actually has. Tick the task's checkbox only when Review's status is `pass`.

## 3. Run the gate

Take the change and task from the user's invocation arguments, or else the task this session started.

```bash
keel gate task-complete --change <change> --task <task>
```

- `pass`: the task is complete. Report it to the owner with what changed and what was run.
- `fail` or `needs-review`: report the problem as it reads and fix the record or the work. Do not edit the task's contract to get past the gate.
