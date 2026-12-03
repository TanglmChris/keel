## Context

F1 — The npm latest version is 5.234.0, and its tag points to `4724ec12`. Codex workflow result reading landed later at `0dcfd2f0`. Basis is the registry, remote tags, and [PR #585](https://github.com/TanglmChris/keel/pull/585).

## Decisions

D1 — Update all existing release pins together to 5.234.1 with the repository bump script, document the shipped behavior, and use the owner PR and trusted publisher already in the repository. Verify the public npm artifact after publication. Basis is the established release workflow and the request for a fixed version.

D2 — Publish reproducible samples for the already-shipped Codex commands and local fixture. Dedupe uses the record ID within one local managed role registry for as long as its claim survives. A native observation gives no independent writer-release or external-effect proof. Basis is `deliveryReceipt`, the public CLI tests, and the archived native writer probe. Opting in and reading a result are independent of the workflow's acceptance.

D3 — The release is for a Codex workflow pilot. Kaiwu owns workflow acceptance and keeps any production changes separate. Keel retains cross-adapter observation and safe recovery under [#544](https://github.com/TanglmChris/keel/issues/544). Basis is the existing separation between native evidence, business workflow state, and deployment.

## Open Questions

None.
