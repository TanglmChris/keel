# Delta Specification: keel-external-agents

## MODIFIED Requirements

### Requirement: The external agent catalog records facts and is read on demand

Keel MUST bundle a catalog entry for each external model CLI it knows (`agy`, `codex`, and `dsh`) and MUST merge entries from a machine-local `agents.json` under the Keel home directory, where each field a machine entry declares replaces that field of the bundled entry with the same name and a name the bundle lacks adds an entry. An entry MUST carry a command template, the sandbox it offers per mode or none, optionally a description of a sandbox its CLI applies by itself whatever the mode, which `keel agents <name>` MUST print on its Sandbox line, where it sends data, and pitfalls each stamped with a date and a source, and MUST NOT carry a statement of which work the agent suits. `keel agents` MUST list every entry with its source, whether its executable resolves, and whether the current project allows it. `keel context` and session-start output MUST NOT include the catalog.

#### Scenario: Bundled entries list with their resolution
- **WHEN** `keel agents` runs with no machine file
- **THEN** it lists `agy`, `codex`, and `dsh` as bundled, each with its resolved executable path or `not found`
- **AND THEN** `keel agents codex` prints its template, sandboxes, destination, and every dated pitfall

#### Scenario: Bundled agy entry reports its headless command, sandbox boundary, and dated pitfalls
- **WHEN** `keel agents agy` runs
- **THEN** it prints the `agy` headless command template passing the prompt file via `-p="$(cat {prompt})"` and capturing stderr to `{out}.stderr`, reports no read-only sandbox for `helper` or `implementation` while honestly describing `--sandbox` as terminal-only containment (not an OS write sandbox for `edit_file`/`write_file`), names Google as destination, and lists dated pitfalls with sources

#### Scenario: An agy brief requires a separate worktree and passes the prompt file safely to -p
- **WHEN** `keel agents brief agy --mode helper` runs against the current checkout
- **THEN** it is refused because `agy` offers no read-only sandbox and needs a separate worktree
- **AND WHEN** it runs with a separate worktree for an allowed `agy` and the printed command executes against a stub `agy` with prompts starting with `---` or containing quotes/shell metacharacters
- **THEN** the stub receives the exact prompt text via `-p=...`, stderr is written to `{out}.stderr`, and the exit status is recorded beside `{out}`

#### Scenario: dsh's own sandbox is described
- **WHEN** `keel agents dsh` runs
- **THEN** its Sandbox line says the headless profile applies a workspace-write file policy of its own and still needs a separate worktree
- **AND THEN** its pitfalls name the refused `/dev/stdout` and `PYTHONPYCACHEPREFIX`, and none says it reads and writes wherever it is started

#### Scenario: A machine entry overrides a bundled one
- **WHEN** the machine file declares `dsh` with a different executable path
- **THEN** `keel agents` lists `dsh` with source `machine` and that path
- **AND THEN** the fields the machine entry did not declare keep their bundled values

#### Scenario: A malformed machine file is reported, not half-read
- **WHEN** the machine file is not valid JSON
- **THEN** `keel agents` names the file and the parse error and lists only the bundled entries

#### Scenario: Session start carries no catalog
- **WHEN** `keel context` runs in a project that allows external agents
- **THEN** its output names no catalog entry and no pitfall
