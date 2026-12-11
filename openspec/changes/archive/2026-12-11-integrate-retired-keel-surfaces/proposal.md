## Why

The owner approved retirement of Keel chat, session shifts, and system-resource monitoring and leases. The archived retirement candidate still sits on the 5.234.1 baseline. Current main adds package/runtime checks, risk routing, startup isolation and managed execution capabilities that must survive the integration.

## What Changes

- Transplant the already reviewed retirement candidate, including its archived authority and active specifications, onto the current baseline.
- Resolve overlapping changes while preserving the retained Git branch lock, guard and native managed-workflow behavior.
- Validate one coherent candidate before starting any breaking release or consumer switch.

## Capabilities

This integrates the existing retirement delta and the currently published capabilities. It introduces no additional behavior decisions.

## Impact

The candidate affects the CLI, native adapters and hooks, generated protocol, active specifications, validation, and operator documentation. Existing on-disk host and worktree identity remains readable. Kaiwu Flow owns the consumer migration discussed in [Kaiwu #601](https://github.com/TanglmChris/kaiwu-ip/issues/601).
