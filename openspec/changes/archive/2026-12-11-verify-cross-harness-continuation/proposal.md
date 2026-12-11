## Why

#544 needs a shared acceptance case for the boundary between native transport and workflow continuation. Recent installed Codex 0.177.1 also falls outside the original acknowledgement recovery qualification even though it retains native client message identity.

## What Changes

- Preserve a reproducible, isolated Codex-to-AGY continuation run with a real worktree checkpoint, lost external reply, writer exit and controller restart.
- Qualify acknowledged native submission recovery on Codex 0.177.1 after confirming its public native history behavior.

## Capabilities

The existing portable execution spec already limits correlated recovery to verified native adapters. Qualifying a specific compatible native version does not introduce another protocol.

## Impact

The temporary fixture uses real Codex and AGY, a synthetic external action and an explicitly prepared Linux writer domain. The product change extends the verified acknowledgement-recovery path. Trusted production supervision and deployment acceptance remain tracked by #544.
