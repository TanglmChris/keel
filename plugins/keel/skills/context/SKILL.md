---
name: context
description: Report Keel session status, selected task, next action, and version agreement. Use when explicitly invoked by the user to inspect where Keel says this session stands.
user-invocable: false
disable-model-invocation: true
---

# context

Run only when explicitly invoked by the user. Report the state this session is working from; the mechanism is `keel context`, and this skill only orders what to report.

```bash
keel context
```

Tell the owner, in the language `keel/config.yaml` declares under `owner_language:`, or else the language they write in:

- the status, and the selected change and task, if any;
- the next action, or the reason there is none;
- the `Keel:` version beside the protocol version in `AGENTS.md`'s `keel:start` marker, and say plainly when they disagree;
- any `Protocol:` or `Warning:` line, as it reads.

Do not start the next action. This workflow reports; it decides nothing.
