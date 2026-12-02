## ADDED Requirements

### Requirement: AGY capabilities report managed roles conservatively
`keel capabilities --target agy --json` and `keel --doctor --target agy` MUST report `host.managedRoles` at `level: "manual"`, naming the `keel agy list|status|start|deliver|handover|drain --repo <path> --json` command surface and stating that source tests and dated real-host probes do not establish this installation's runtime connectivity or trust.

#### Scenario: Capabilities probe reports AGY managedRoles as manual
- **WHEN** `keel capabilities --target agy --json` runs
- **THEN** the JSON output includes `host.managedRoles.level === "manual"` and references `keel agy` without promoting hook or managed-role capabilities above `manual`/`advisory`
