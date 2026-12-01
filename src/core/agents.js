"use strict";

// External model CLIs (#219).
//
// Keel describes an external agent and compiles the brief it is handed; it never
// launches one. The session's own shell runs the command, which keeps Keel the
// tool that starts no process and sends nothing, as everywhere else in it.
//
// The catalog records facts a reader can check — the command template, the
// sandbox offered per mode, where data goes, and pitfalls each stamped with a
// date and a source. It carries no field saying what an agent is good at: a
// judgement resident in the session steers the agent that reads it, and goes
// stale with the next model version (owner, 2026-10-04). Which work suits an
// external agent is the project's to write, the way lenses are.

const childProcess = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const { readExternalAgents } = require("./config");

const FIELDS = ["executable", "command", "sandbox", "ownSandbox", "sendsTo", "pitfalls"];
const MODES = ["helper", "implementation"];

const RTL_TOOLCHAIN = "rtl_ppa_prj docs/toolchain.md (main 632ad85)";
const DSH_MAC_BUNDLE = "/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh";

const BUNDLED = {
  agy: {
    executable: "agy",
    command: 'cd {dir} && {executable} --sandbox --output-format text -p="$(cat {prompt})" > {out} 2> {out}.stderr',
    sandbox: { helper: null, implementation: null },
    ownSandbox: "--sandbox confines terminal commands only and does not restrict edit_file/write_file; headless mode auto-denies unapproved tools while exiting 0 (inspect {out}.stderr), and a separate worktree is a collaboration boundary rather than an OS write sandbox (agy 1.5.20, 2026-11-30)",
    sendsTo: "Google, under the Google account or Gemini API key configured in Antigravity CLI",
    pitfalls: [
      {
        date: "2026-11-30",
        source: "agy 1.5.20 live probe & https://antigravity.google/docs/cli/headless.md (#576)",
        text: "`-p` requires a value argument (bare `-p` exits 2 with `flag needs an argument: -p`, and `-p -` sends literal `\"-\"`). Passing `-p=\"$(cat {prompt})\"` handles leading `---` safely, strips trailing newlines and NULs, and hits Linux's 128 KiB `MAX_ARG_STRLEN` single-argument limit on oversized briefs (use `--input-format stream-json --output-format stream-json` for large prompts).",
      },
      {
        date: "2026-11-30",
        source: "agy 1.5.20 live probe & https://antigravity.google/docs/cli/headless.md (#576)",
        text: "Unapproved tool calls in headless mode are auto-denied while still exiting 0 with a notice on stderr (`{out}.stderr`). Configure scoped `permissions.allow` rules in `~/.gemini/antigravity-cli/settings.json` for implementation runs (or pass `--dangerously-skip-permissions` only in a trusted isolated worktree), and always inspect `{out}.stderr` and `{out}` (or use `--output-format json` and check `.status == \"SUCCESS\"`).",
      },
      {
        date: "2026-11-30",
        source: "agy 1.5.20 live probe (#576)",
        text: "`--mode plan` has no effect when `--disable-slash-commands` is passed (prints a warning), and `--sandbox` confines terminal commands rather than enforcing a read-only workspace, so always run in a separate worktree.",
      },
      {
        date: "2026-11-30",
        source: "https://antigravity.google/docs/cli/headless.md (#576)",
        text: "Headless mode reuses cached credentials from an interactive `agy` session (or `modelProvider: \"gemini\"` with `GEMINI_API_KEY`); unauthenticated runs exit non-zero with `authentication required`.",
      },
    ],
  },
  codex: {
    executable: "codex",
    command: "{executable} exec -s {sandbox} -C {dir} -o {out} - < {prompt}",
    sandbox: { helper: "read-only", implementation: "workspace-write" },
    sendsTo: "OpenAI, under the account codex is signed in with",
    pitfalls: [
      {
        date: "2026-10-04",
        source: RTL_TOOLCHAIN,
        text: "Given a prompt argument and no stdin, it waits on stdin forever. Pass the prompt on stdin with `-`, or redirect `< /dev/null`.",
      },
      {
        date: "2026-10-01",
        source: RTL_TOOLCHAIN,
        text: "`codex exec resume` against a Codex Desktop thread breaks on version, write lock, and session format. Start a fresh `codex exec` and put the context in the prompt file.",
      },
      {
        date: "2026-10-04",
        source: RTL_TOOLCHAIN,
        text: "It has a usage quota. When the quota is hit it names the time it can retry.",
      },
      {
        date: "2026-10-04",
        source: "https://github.com/TanglmChris/keel/issues/221",
        text: "Parallel runs under one account share one quota. Four runs started together and three stopped on the usage limit within five minutes, leaving half-done work in their worktrees.",
      },
      {
        date: "2026-10-02",
        source: "https://github.com/TanglmChris/keel/issues/194",
        text: "A recurring check that asks the model to poll for messages burned the whole quota. Never have it poll with the model.",
      },
      {
        date: "2026-10-04",
        source: "codex exec --help, codex-cli 0.159.3",
        text: "`-s` takes read-only, workspace-write, or danger-full-access. `-C` sets the directory it works in and `-o` the file its last message is written to.",
      },
      {
        date: "2026-10-05",
        source: "rtl_ppa_prj design session, codex_wcmux run",
        text: "A run can exit non-zero after its products exist: one hit its quota while tidying up and never wrote its result file. Have the brief write the result file before any cleanup, and on a non-zero exit read the products before calling the run failed.",
      },
    ],
  },
  dsh: {
    executable: "dsh",
    command: "cd {dir} && TMPDIR={tmp} PYTHONPYCACHEPREFIX={tmp}/pycache {executable} --profile headless - < {prompt} > {out}",
    sandbox: { helper: null, implementation: null },
    ownSandbox: "the headless profile applies its own workspace-write file policy: outside the directory it starts in, writes are refused (including /dev/stdout and ~/Library/Caches) while /tmp stays writable; inside it, it writes freely, so it still needs a separate worktree (dsh 0.2.0-rc.2, #259)",
    sendsTo: "DeepSeek, through the provider the profile configures (by default deepseek-official, model deepseek-flash)",
    pitfalls: [
      {
        date: "2026-10-05",
        source: "ls -l ~/.local/bin/dsh and dsh --version, 0.2.0-rc.2 (rtl_ppa_prj #191)",
        text: "In this macOS installation, the CLI lives inside the app bundle and `~/.local/bin/dsh` is a symlink to that file. Keel prefers the executable bundle on macOS and otherwise looks for `dsh` on PATH.",
      },
      {
        date: "2026-10-05",
        source: "dsh --profile headless, 0.2.0-rc.2 (rtl_ppa_prj #191)",
        text: "First use needs a DeepSeek API key, stored once through the app's Models page or exported as DEEPSEEK_API_KEY where it is launched; until then the headless profile fails with MISSING_CREDENTIAL. With the key stored it runs from any directory.",
      },
      {
        date: "2026-10-05",
        source: "https://github.com/TanglmChris/keel/issues/259",
        text: "It offers no sandbox flag and no working-directory flag, and its headless profile has no read-only mode: it writes freely inside the directory it starts in, so start it in a separate worktree.",
      },
      {
        date: "2026-10-05",
        source: "https://github.com/TanglmChris/keel/issues/259",
        text: "Writing /dev/stdout is refused (`Operation not permitted`), so a tool that writes through it, such as yosys `tee -o /dev/stdout`, fails in its shell. One run spent about an hour working around it.",
      },
      {
        date: "2026-10-05",
        source: "https://github.com/TanglmChris/keel/issues/259",
        text: "macOS Python's cache directory under ~/Library/Caches is not writable, so `python -m compileall` fails unless PYTHONPYCACHEPREFIX points inside a writable directory. The brief's command sets it, and TMPDIR, to `tmp/` beside the brief.",
      },
      {
        date: "2026-10-04",
        source: "dsh headless --help, 0.2.0-rc.2",
        text: "`--json` writes newline-delimited run events instead of the final message, and `--session-id <id>` adopts an existing session.",
      },
    ],
  },
};

// Pitfalls of handing work to any external process, whichever CLI it is.
const GENERAL_PITFALLS = [
  {
    date: "2026-10-05",
    source: "rtl_ppa_prj verify session",
    text: "Stop a delegate by its PID or by its own output directory, never `pkill -f <pattern>`: a pattern matched other sessions' processes of the same command and killed them, twice in one day.",
  },
  {
    date: "2026-10-04",
    source: RTL_TOOLCHAIN,
    text: "Never share a branch or worktree with it. A delegate committed on the branch another session had checked out, staled that session's index, and nearly overwrote its commits.",
  },
  {
    date: "2026-10-04",
    source: RTL_TOOLCHAIN,
    text: "Its shell does not inherit your environment script. Write the PATH it needs into the brief.",
  },
  {
    date: "2026-10-04",
    source: "https://github.com/TanglmChris/rtl_ppa_prj/issues/104",
    text: "Bound the run and name its product. A verification handed over to run on its own for ten hours spent most of it packaging and uploading about 1.9 GB of evidence.",
  },
  {
    date: "2026-10-04",
    source: RTL_TOOLCHAIN,
    text: "macOS has no `timeout`. Run it in the background and watch it yourself.",
  },
];

function keelHome() {
  return process.env.KEEL_HOME || path.join(os.homedir(), ".keel");
}

function machineFile() {
  return path.join(keelHome(), "agents.json");
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// The machine file adds entries and overrides fields. A field it declares
// outside the fact fields is reported and dropped, so the file cannot carry the
// judgement the bundle leaves out. A file Keel cannot parse contributes nothing:
// half of a file is a catalog nobody wrote.
function readMachineEntries(problems) {
  const file = machineFile();
  if (!fs.existsSync(file)) return {};
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    problems.push(`${file} is not valid JSON (${error.message}); none of its entries are used.`);
    return {};
  }
  const agents = parsed && typeof parsed === "object" ? parsed.agents : null;
  if (!agents || typeof agents !== "object" || Array.isArray(agents)) {
    problems.push(`${file} has no "agents" object; none of its entries are used.`);
    return {};
  }
  return agents;
}

function loadCatalog() {
  const problems = [];
  const entries = {};
  for (const [name, entry] of Object.entries(BUNDLED)) {
    const executable = name === "dsh" && process.platform === "darwin" && isExecutable(DSH_MAC_BUNDLE)
      ? DSH_MAC_BUNDLE
      : entry.executable;
    entries[name] = { name, source: "bundled", ...clone(entry), executable };
  }
  for (const [name, declared] of Object.entries(readMachineEntries(problems))) {
    if (!declared || typeof declared !== "object" || Array.isArray(declared)) {
      problems.push(`agents.json entry ${name} is not an object; it is not used.`);
      continue;
    }
    const unknown = Object.keys(declared).filter((key) => !FIELDS.includes(key));
    if (unknown.length > 0) {
      problems.push(
        `agents.json entry ${name} declares ${unknown.join(", ")}, outside the fact fields `
          + `(${FIELDS.join(", ")}); ${unknown.length === 1 ? "it was" : "they were"} dropped.`
      );
    }
    const base = entries[name] || { name, sandbox: { helper: null, implementation: null }, pitfalls: [] };
    const merged = { ...base, source: "machine" };
    for (const key of FIELDS) {
      if (key in declared) merged[key] = clone(declared[key]);
    }
    if (!merged.executable || !merged.command) {
      problems.push(`agents.json entry ${name} names no executable or no command; it is not used.`);
      continue;
    }
    merged.sandbox = { helper: null, implementation: null, ...(merged.sandbox || {}) };
    merged.pitfalls = Array.isArray(merged.pitfalls) ? merged.pitfalls : [];
    entries[name] = merged;
  }
  return { entries, problems };
}

function isExecutable(file) {
  try {
    fs.accessSync(file, fs.constants.X_OK);
    return fs.statSync(file).isFile();
  } catch {
    return false;
  }
}

// An absolute path resolves when it exists; a bare name is looked up on PATH.
function resolveExecutable(executable) {
  if (path.isAbsolute(executable)) return isExecutable(executable) ? executable : null;
  for (const dir of (process.env.PATH || "").split(path.delimiter)) {
    if (!dir) continue;
    const candidate = path.join(dir, executable);
    if (isExecutable(candidate)) return candidate;
  }
  return null;
}

function describeAgents(repo) {
  const { entries, problems } = loadCatalog();
  const declaration = readExternalAgents(repo);
  problems.push(...declaration.problems);
  const agents = Object.values(entries)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((entry) => ({
      name: entry.name,
      source: entry.source,
      executable: entry.executable,
      resolved: resolveExecutable(entry.executable),
      allowed: declaration.allow.includes(entry.name),
      command: entry.command,
      sandbox: entry.sandbox,
      ownSandbox: entry.ownSandbox || null,
      sendsTo: entry.sendsTo || null,
      pitfalls: entry.pitfalls,
    }));
  return {
    schemaVersion: 1,
    command: "agents",
    agents,
    pitfalls: GENERAL_PITFALLS,
    declaration: {
      declared: declaration.declared,
      allow: declaration.allow,
      egressDeny: declaration.egressDeny,
    },
    problems,
    note: "Keel launches no agent. It lists the catalog and compiles the brief; the session runs the command.",
  };
}

function sandboxLine(sandbox, ownSandbox) {
  const modes = MODES.map((mode) => `${mode} ${sandbox[mode] || "none (needs a separate worktree)"}`).join("; ");
  return ownSandbox ? `${modes}. Its own: ${ownSandbox}` : modes;
}

function pitfallLines(pitfalls) {
  return pitfalls.map((item) => `- ${item.date} (${item.source}): ${item.text}`);
}

function renderListing(payload) {
  const lines = ["External agents (read on demand; Keel launches none):"];
  for (const agent of payload.agents) {
    lines.push(
      `- ${agent.name} [${agent.source}] ${agent.resolved || "not found"} — `
        + (agent.allowed ? "allowed here" : "not allowed here")
    );
  }
  if (!payload.declaration.declared) {
    lines.push("This project declares no external_agents: block, so it allows none.");
  }
  lines.push("", "General pitfalls:", ...pitfallLines(payload.pitfalls));
  for (const problem of payload.problems) lines.push(`Problem: ${problem}`);
  lines.push("", "Show one: keel agents <name>");
  return `${lines.join("\n")}\n`;
}

function renderAgent(payload, agent) {
  const lines = [
    `${agent.name} [${agent.source}]`,
    `Executable: ${agent.executable} → ${agent.resolved || "not found"}`,
    `Command: ${agent.command}`,
    `Sandbox: ${sandboxLine(agent.sandbox, agent.ownSandbox)}`,
    `Sends to: ${agent.sendsTo || "not recorded"}`,
    `Allowed here: ${agent.allowed ? "yes" : "no"}`,
    "",
    "Pitfalls:",
    ...pitfallLines(agent.pitfalls),
    "",
    "General pitfalls:",
    ...pitfallLines(payload.pitfalls),
  ];
  for (const problem of payload.problems) lines.push(`Problem: ${problem}`);
  return `${lines.join("\n")}\n`;
}

// --- the brief -------------------------------------------------------------------

// A glob over repo-relative paths: `**` crosses directories, `*` and `?` do not.
// A pattern ending in `/` names everything under that directory.
function globToRegExp(pattern) {
  const source = pattern.endsWith("/") ? `${pattern}**` : pattern;
  let out = "";
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (char === "*" && source[index + 1] === "*") {
      out += ".*";
      index += 1;
      if (source[index + 1] === "/") index += 1;
    } else if (char === "*") out += "[^/]*";
    else if (char === "?") out += "[^/]";
    else out += char.replace(/[.+^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${out}$`);
}

function egressHits(paths, egressDeny) {
  const hits = [];
  for (const raw of paths) {
    const candidate = String(raw).replace(/^\.\//, "");
    if (!candidate || candidate === "none") continue;
    for (const entry of egressDeny) {
      if (globToRegExp(entry.pattern).test(candidate)) hits.push({ path: candidate, ...entry });
    }
  }
  return hits;
}

function git(dir, ...args) {
  const result = childProcess.spawnSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : null;
}

function realpath(file) {
  try {
    return fs.realpathSync(file);
  } catch {
    return path.resolve(file);
  }
}

// A separate worktree of the same repository: a different top level, the same
// git common directory. The host's write guard is a hook on the host's own tool
// calls, so a process the session launches writes past it; the checkout it runs
// in is then the only write boundary there is.
function worktreeRefusal(repo, dir, repoGiven) {
  const top = git(dir, "rev-parse", "--show-toplevel");
  const common = git(dir, "rev-parse", "--path-format=absolute", "--git-common-dir");
  const ownTop = git(repo, "rev-parse", "--show-toplevel");
  const ownCommon = git(repo, "rev-parse", "--path-format=absolute", "--git-common-dir");
  const how = "Create one with `git worktree add <path>` and pass it as --dir.";
  if (!top || !common || !ownTop || !ownCommon) {
    return `--dir ${dir} is not a git worktree of this repository. ${how}`;
  }
  if (realpath(common) !== realpath(ownCommon)) {
    return `--dir ${dir} belongs to a different repository. ${how}`;
  }
  // Keel cannot see the session's checkout, only the one it was pointed at
  // (#262): name that one and how it was chosen, rather than claim the session's.
  if (realpath(top) === realpath(ownTop)) {
    const from = repoGiven ? "named by --repo" : "the one containing the current directory";
    return (
      `--dir ${dir} is the checkout this command runs in, ${realpath(ownTop)} (${from}). `
      + "The write guard does not reach an external process, so it needs a separate worktree "
      + `of this repository. Run this from the session's own checkout, or pass --repo <it>. ${how}`
    );
  }
  return null;
}

function shellQuote(value) {
  const text = String(value);
  return /^[A-Za-z0-9_./:=@%+-]+$/.test(text) ? text : `'${text.replace(/'/g, "'\\''")}'`;
}

function fillCommand(template, values) {
  return template.replace(/\{(executable|sandbox|dir|prompt|out|tmp)\}/g, (_, key) => shellQuote(values[key]));
}

const BRIEF_PROHIBITIONS = [
  "Do not commit, push, merge, rebase, or switch branches.",
  "Do not open, close, label, or comment on issues or pull requests.",
  "Do not edit OpenSpec or Keel state: nothing under openspec/ or keel/, and no AGENTS.md or CLAUDE.md.",
  "Do not update a task's checkbox, Contract, Evidence, or Review.",
];

function renderBrief({ agent, mode, dir, projection, source, result, tmp }) {
  const list = (items) => (items.length ? items.map((item) => `- ${item}`) : ["- none"]);
  const lines = [
    `# Brief for ${agent.name}: ${source.change}#${source.task}`,
    "",
    `Mode: ${mode}${agent.sandbox[mode] ? ` (sandbox ${agent.sandbox[mode]})` : ""}`,
    `Working directory: ${dir}`,
    `Write your final report to: ${result}`,
    ...(tmp ? [`Temporary files: ${tmp} (TMPDIR points there); put none anywhere else.`] : []),
    "",
    "## Task",
    "",
    projection.objective,
    "",
    "## Acceptance",
    "",
    ...list(projection.acceptance || []),
    "",
    "## Read",
    "",
    ...list(projection.read || []),
    "",
  ];
  if (mode === "implementation") {
    lines.push("## Touch: change only these files", "", ...list(projection.touch || []), "");
  } else {
    lines.push("## Writes", "", "- Write nothing in the repository. Report only.", "");
  }
  lines.push(
    "## Verification checks",
    "",
    ...list(projection.evidenceContract || []),
    "",
    "## Prohibitions",
    "",
    ...list([
      ...BRIEF_PROHIBITIONS,
      `Stay inside ${dir}; read and write nothing outside it.`,
      ...(mode === "helper" ? ["Write no file in the repository."] : []),
      ...(projection.prohibitions || []),
    ]),
    "",
    "## Return",
    "",
    "Report what you changed and the output of each verification check you ran. Your report is "
      + "a claim: the calling session re-runs every check before anything counts as evidence.",
    "",
    `Contract: ${projection.fingerprint?.schema || "keel-task-capsule/v1"} ${projection.fingerprint?.value || ""}`.trim(),
    ""
  );
  return lines.join("\n");
}

// The task an external CLI is handed, compiled from the capsule (#414 moved it
// off the removed subagent projection). An implementation brief still needs the
// write guard active for this exact task: the host's guard never sees an
// external process, so this refusal is the only check its writes get before
// they happen, and an absent manifest would pass every one of them silently.
function compileTaskBrief(repo, options) {
  const { selectTaskContract } = require("./projection");
  const { guardStatus } = require("./guard");
  const refused = (reason, warnings = []) => ({ status: "blocked", reasons: [reason], warnings });
  const selected = selectTaskContract(repo, options);
  if (selected.reason) return refused(selected.reason, selected.warnings);
  const { change, taskId, contract, owner, warnings } = selected;
  const capsule = contract.capsule;
  if (options.mode === "implementation") {
    if (capsule.mode !== "implementation" || capsule.touch.length === 0 || capsule.touch.includes("none")) {
      return refused("An implementation brief requires an implementation task with a Touch write boundary.", warnings);
    }
    const guard = guardStatus(repo);
    if (guard.status !== "active") {
      return refused(
        `An implementation brief requires an active write guard; status is ${guard.status}. `
          + guard.problems.map((item) => item.message).join(" ")
          + " Run `keel gate task-start` for the selected task first.",
        warnings
      );
    }
    const manifest = guard.manifest;
    if (manifest.change !== change || manifest.task !== taskId
      || manifest.fingerprint.value !== contract.fingerprint.value
      || JSON.stringify([...manifest.touch].sort()) !== JSON.stringify([...capsule.touch].sort())) {
      return refused("An implementation brief requires a write guard matching the selected task, fingerprint and Touch boundary.", warnings);
    }
  }
  const prohibitions = [
    ...capsule.prohibitions,
    "must not update task execution records or contract authority: checkbox, Contract, Evidence, Review, Covers, Touch, Verify or Acceptance",
    ...(options.mode === "helper" ? ["must not write product or task record files"] : []),
  ];
  return {
    status: "ready",
    source: { authority: "OpenSpec", owner, change, task: taskId },
    projection: {
      objective: capsule.task.title,
      acceptance: capsule.acceptance,
      read: capsule.read,
      touch: capsule.touch,
      evidenceContract: capsule.verification.commands.map((item) => `${item.label}: ${item.check}`),
      fingerprint: contract.fingerprint,
      prohibitions,
    },
    reasons: [],
    warnings: [...warnings],
  };
}

function compileBrief(repo, options) {
  const blocked = (reasons, warnings = []) => ({
    schemaVersion: 1, command: "agents brief", status: "blocked",
    agent: options.name, mode: options.mode, reasons, warnings,
  });
  const declaration = readExternalAgents(repo);
  if (declaration.unreadable.length > 0) {
    return blocked([
      ...declaration.problems,
      "Every brief is refused until keel/config.yaml external_agents: reads cleanly.",
    ]);
  }
  const example = "external_agents:\n  allow:\n    - codex\n  egress_deny:\n    - secrets/**: <reason>";
  if (!declaration.declared) {
    return blocked([
      "This project declares no external_agents: block, so it allows no external agent. "
        + `Declare the agents it allows in keel/config.yaml:\n${example}`,
    ]);
  }
  const { entries } = loadCatalog();
  const entry = entries[options.name];
  if (!declaration.allow.includes(options.name)) {
    return blocked([
      `external_agents: allow: does not name ${options.name}; allowed: `
        + `${declaration.allow.join(", ") || "none"}.`,
    ]);
  }
  if (!entry) {
    return blocked([
      `No catalog entry named ${options.name}; known: ${Object.keys(entries).join(", ")}. `
        + "Add one to agents.json under the Keel home directory.",
    ]);
  }
  const projected = compileTaskBrief(repo, options);
  if (projected.status !== "ready") return blocked(projected.reasons, projected.warnings);
  const projection = projected.projection;
  const hits = egressHits([...(projection.read || []), ...(projection.touch || [])],
    declaration.egressDeny);
  if (hits.length > 0) {
    return blocked(hits.map((hit) =>
      `${hit.path} matches egress_deny ${hit.pattern} (${hit.reason}); it must not be handed to ${entry.name}.`));
  }
  const dir = path.resolve(options.dir);
  const needsWorktree = options.mode === "implementation" || !entry.sandbox.helper;
  if (needsWorktree) {
    const refusal = worktreeRefusal(repo, dir, options.repoGiven);
    if (refusal) {
      const why = options.mode === "implementation" ? ""
        : `${entry.name} offers no read-only sandbox, so even a helper run needs a separate worktree. `;
      return blocked([why + refusal]);
    }
  }
  const out = path.resolve(options.out);
  const result = out.replace(/(\.md)?$/, ".result.md");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  // A template's {tmp} is a directory beside the brief, inside whatever the
  // agent's own sandbox lets it write when --out is in its worktree (#259).
  const tmp = entry.command.includes("{tmp}") ? path.join(path.dirname(out), "tmp") : null;
  if (tmp) fs.mkdirSync(tmp, { recursive: true });
  fs.writeFileSync(out, renderBrief({
    agent: entry, mode: options.mode, dir, projection, source: projected.source, result, tmp,
  }));
  // A subshell, so a `cd` in a template does not move the caller, and the exit
  // status beside the result, because it is the one account of how the run
  // ended that is not the agent's own report (#221).
  const exit = `${result.replace(/\.md$/, "")}.exit`;
  const filled = fillCommand(entry.command, {
    executable: resolveExecutable(entry.executable) || entry.executable,
    sandbox: entry.sandbox[options.mode] || "",
    dir,
    prompt: out,
    out: result,
    tmp: tmp || "",
  });
  const run = `( ${filled} ); echo $? > ${shellQuote(exit)}`;
  return {
    schemaVersion: 1,
    command: "agents brief",
    status: "ready",
    agent: entry.name,
    mode: options.mode,
    prompt: out,
    result,
    exit,
    run,
    source: projected.source,
    reasons: [],
    warnings: [
      ...projected.warnings,
      "Keel cannot observe what the agent reads beyond the brief; egress_deny guards what is handed over, not what it can open.",
      "Keel launched nothing. Run the command yourself, then re-run every check before recording Evidence.",
    ],
  };
}

function runBrief(argv) {
  const options = { name: null, mode: null, dir: null, out: null, change: null, task: null };
  let json = false;
  let repo = process.cwd();
  const flags = { "--mode": "mode", "--dir": "dir", "--out": "out", "--change": "change", "--task": "task" };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") json = true;
    else if (arg === "--repo") {
      repo = argv[++index] || "";
      options.repoGiven = true;
    } else if (flags[arg]) options[flags[arg]] = argv[++index] || "";
    else if (options.name === null && !arg.startsWith("-")) options.name = arg;
    else {
      process.stderr.write(`keel agents brief: unexpected argument ${arg}\n${BRIEF_USAGE}\n`);
      return 2;
    }
  }
  if (!options.name || !MODES.includes(options.mode) || !options.dir || !options.out) {
    process.stderr.write(`${BRIEF_USAGE}\n`);
    return 2;
  }
  const payload = compileBrief(path.resolve(repo), options);
  if (json) process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  else if (payload.status === "ready") {
    process.stdout.write(
      `Brief: ${payload.prompt}\nRun: ${payload.run}\nExit status: written to ${payload.exit}\n`
        + payload.warnings.map((item) => `Warning: ${item}\n`).join("")
    );
  } else {
    process.stdout.write(
      `Brief: blocked\n${payload.reasons.map((item) => `Reason: ${item}\n`).join("")}`
    );
  }
  return payload.status === "ready" ? 0 : 3;
}

const BRIEF_USAGE = "usage: keel agents brief <name> --mode helper|implementation --dir <path> --out <file> "
  + "[--change name] [--task id] [--repo path] [--json]";

const USAGE = "usage: keel agents [name] [--repo path] [--json]\n       keel agents brief <name> --mode helper|implementation --dir <path> --out <file>";

function runAgents(argv) {
  let json = false;
  let repo = process.cwd();
  let name = null;
  if (argv[0] === "brief") return runBrief(argv.slice(1));
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") json = true;
    else if (arg === "--repo") repo = argv[++index] || "";
    else if (arg === "--help" || arg === "-h") {
      process.stdout.write(`${USAGE}\n`);
      return 0;
    } else if (name === null && !arg.startsWith("-")) name = arg;
    else {
      process.stderr.write(`keel agents: unexpected argument ${arg}\n${USAGE}\n`);
      return 2;
    }
  }
  const payload = describeAgents(path.resolve(repo));
  if (name !== null) {
    const agent = payload.agents.find((item) => item.name === name);
    if (!agent) {
      process.stderr.write(
        `keel agents: no agent named ${name}; known: ${payload.agents.map((item) => item.name).join(", ")}\n`
      );
      return 1;
    }
    process.stdout.write(json ? `${JSON.stringify({ ...payload, agents: [agent] }, null, 2)}\n`
      : renderAgent(payload, agent));
    return 0;
  }
  process.stdout.write(json ? `${JSON.stringify(payload, null, 2)}\n` : renderListing(payload));
  return 0;
}

module.exports = {
  BUNDLED,
  compileBrief,
  GENERAL_PITFALLS,
  describeAgents,
  loadCatalog,
  resolveExecutable,
  runAgents,
};
