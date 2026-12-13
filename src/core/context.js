"use strict";

// Keel 4.1.0 stateless continuity contract.

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { compareReleaseVersions, protocolMarker } = require("../../plugins/keel/scripts/release-version");
const {
  ACCEPTED_REVIEW_STATUSES,
  compileTaskContract,
  field,
  parseTasks,
} = require("./task-contract");
const {
  readStandingAuthorization,
  readFullModePaths,
  fullModePathsUnreadableMessage,
  readExecutorTier,
  readMergeDeclaration,
  readReadOnlyRoles,
  readSyncDeclaration,
  readOwnerLanguage,
  ownerLanguageRule,
} = require("./config");
const { isKeelSourceRepo } = require("./capabilities");
const { guardHolds } = require("./guard");
const { previewRecordedStart } = require("./gates");
const { diagnoseDrift, driftCause } = require("./drift");

const NEXT_ACTIONS = new Set([
  "discuss",
  "author",
  "task-start",
  "task-complete",
  "change-close",
  "none",
]);

function taskRecords(tasksPath) {
  const content = fs.readFileSync(tasksPath, "utf8");
  return parseTasks(content).map((task) => ({
    ...task,
    content,
    complete: task.checked,
  }));
}

// The invocation the action's name stands for. Everything it needs is in the
// same result, and the failure it prevents is the one issue #112 reports: an
// action name followed by an attempt that fails on an argument Keel knew was
// required. Change and task are named explicitly rather than left to
// inference, because a reader may run the printed line later or elsewhere,
// where inference would answer about a different repository state.
function nextActionCommand(kind, selection) {
  if (!selection || !selection.change) return null;
  const scope = `--change ${selection.change}`;
  if (kind === "task-start" || kind === "task-complete") {
    if (!selection.task) return null;
    return `keel gate ${kind} ${scope} --task ${selection.task}`;
  }
  if (kind === "change-close") {
    // `--action` is not optional for this stage, so a command printed without
    // it is a command that fails.
    return `keel gate change-close ${scope} --action archive`;
  }
  return null;
}

function result(status, selection, nextAction, read, reasons = [], contract = null) {
  const command = nextActionCommand(nextAction, selection);
  const context = {
    schemaVersion: 1,
    status,
    selection,
    nextAction: command ? { kind: nextAction, command } : { kind: nextAction },
    read,
    reasons,
    warnings: [],
  };
  if (contract) {
    Object.defineProperty(context, "contract", {
      value: contract,
      enumerable: false,
    });
  }
  return context;
}

function blocked(reason, read = []) {
  return result("blocked", null, "none", read, [reason]);
}

function relativePath(repo, target) {
  return path.relative(repo, target).split(path.sep).join("/");
}

function recordedFingerprint(record) {
  const evidence = field(record, "Evidence");
  const match = evidence.match(
    /^\s*-\s*Contract:\s*.*?keel-task-capsule\/v1.*?sha-?256[\s:`]*([a-f0-9]{64})/im
  );
  return match ? match[1].toLowerCase() : null;
}

function taskHasCompletionEvidence(record, contract) {
  const evidence = field(record, "Evidence");
  const commandIds = contract.capsule.verification.commands.map(
    (command) => command.label
  );
  const evidenceIds = new Set(
    [...evidence.matchAll(/^\s*-\s*(M\d+):\s+(?!pending\b)\S.*$/gim)].map(
      (match) => match[1]
    )
  );
  const reviewPassed = new RegExp(
    `^\\s*-\\s*Status:\\s*(?:${ACCEPTED_REVIEW_STATUSES.join("|")})\\s*$`,
    "im"
  ).test(evidence);
  return (
    commandIds.length > 0
    && commandIds.every((commandId) => evidenceIds.has(commandId))
    && reviewPassed
  );
}

// Two hashes and nothing to search was the whole message, and it produced a
// wrong record here: an anchor that moved was written up as a Review edit,
// which is measurably not covered at all. The capsule already knows the answer
// — every authority entry carries the source its text was resolved from — so
// the search set is free. The field that moved is named only when the commit
// that recorded the anchor reproduces it (src/core/drift.js, #342); this search
// set is what remains when no commit does.
function driftSearchSet(contract) {
  const sources = [
    ...new Set(
      (contract.capsule.authority || [])
        .map((entry) => String(entry.source || "").split("#")[0])
        .filter(Boolean)
    ),
  ];
  const where = sources.length > 0
    ? `The fingerprint covers text resolved from: ${sources.join(", ")}.`
    : "The fingerprint covers this task's own resolved authority text.";
  return (
    `${where} Evidence, Review, and the task checkbox are not covered — `
    + "editing them does not move it. Reauthorize by re-running "
    + "`keel gate task-start` and recording the new anchor, after confirming "
    + "the change to the authority above was intended. If a check's assertion "
    + "did not move, add `--keep-evidence <check>` to that re-record; Keel "
    + "records that claim and does not verify it, so state the reason in "
    + "Reauthorizations."
  );
}

function taskSelection(repo, change, record, source, requestedAction = null) {
  const tasksPath = path.join(repo, "openspec", "changes", change, "tasks.md");
  // Only a wholly absent record on a fresh compact task can be inferred.
  // Partial records, malformed anchors and explicit completion stay strict.
  const canRecord = !record.checked && (!requestedAction || requestedAction === "task-start")
    && record.fields.has("Verify") && !record.fields.has("Commands")
    && !/^\s*-\s*(?:Evidence\b|Contract\s*:)/im.test(record.body);
  const preview = canRecord && previewRecordedStart(repo, change, record.content, record);
  const contract = preview || compileTaskContract(repo, change, record);
  if (contract.diagnostics.length > 0) {
    return blocked(
      `Task contract is invalid for ${change}#${record.id}: ${contract.diagnostics
        .map((item) => item.message)
        .join(" ")}`,
      [relativePath(repo, tasksPath)]
    );
  }
  const anchor = recordedFingerprint(record);
  if (anchor && anchor !== contract.fingerprint.value) {
    const anchorLine = (field(record, "Evidence").match(/^\s*-\s*Contract:\s*(.*)$/im) || [])[1];
    const diagnosis = diagnoseDrift(repo, change, record.id, anchorLine, contract);
    return blocked(
      `Task contract fingerprint drift for ${change}#${record.id}: recorded `
        + `sha256:${anchor}, current sha256:${contract.fingerprint.value}. `
        + (diagnosis && diagnosis.kind === "compiler"
          ? driftCause(diagnosis)
          : `${diagnosis ? `${driftCause(diagnosis)} ` : ""}${driftSearchSet(contract)}`),
      [relativePath(repo, tasksPath)]
    );
  }
  const context = result(
    "ready",
    { source, change, task: record.id },
    requestedAction || (
      taskHasCompletionEvidence(record, contract)
        ? "task-complete"
        : "task-start"
    ),
    [relativePath(repo, tasksPath)],
    [],
    contract
  );
  if (preview) context.nextAction.command += " --record";
  return context;
}

function changeArtifacts(changePath) {
  const proposalPath = path.join(changePath, "proposal.md");
  const designPath = path.join(changePath, "design.md");
  const specsPath = path.join(changePath, "specs");
  return {
    proposal: fs.existsSync(proposalPath),
    design: fs.existsSync(designPath),
    specs: fs.existsSync(specsPath),
  };
}

function storageOnly(context) {
  Object.defineProperty(context, "storageOnly", {
    value: true,
    enumerable: false,
  });
  return context;
}

function selectionForChange(repo, change, source) {
  const tasksPath = path.join(repo, "openspec", "changes", change, "tasks.md");
  if (!fs.existsSync(tasksPath)) {
    const changePath = path.dirname(tasksPath);
    if (!fs.existsSync(changePath)) {
      return blocked(`Change does not exist: ${change}`);
    }
    const artifacts = changeArtifacts(changePath);
    if (artifacts.proposal && artifacts.design && artifacts.specs) {
      return blocked(
        `Authored change has no tasks artifact: ${change}.`,
        [relativePath(repo, changePath)]
      );
    }
    return result(
      "ready",
      { source, change, task: null },
      artifacts.proposal || artifacts.design || artifacts.specs ? "author" : "discuss",
      [relativePath(repo, changePath)]
    );
  }

  const records = taskRecords(tasksPath);
  if (records.length === 0) {
    const artifacts = changeArtifacts(path.dirname(tasksPath));
    if (!artifacts.proposal && !artifacts.design && !artifacts.specs) {
      return storageOnly(result(
        "ready",
        { source, change, task: null },
        "none",
        [relativePath(repo, tasksPath)],
        [`Storage-only backlog has no executable task: ${change}.`]
      ));
    }
    if (artifacts.proposal && artifacts.design && artifacts.specs) {
      return blocked(
        `Authored change has an invalid tasks artifact with no executable task: ${change}.`,
        [relativePath(repo, tasksPath)]
      );
    }
    return result(
      "ready",
      { source, change, task: null },
      "author",
      [relativePath(repo, tasksPath)]
    );
  }
  const next = records.find((candidate) => !candidate.complete);
  if (!next) {
    return result(
      "ready",
      { source, change, task: null },
      "change-close",
      [relativePath(repo, tasksPath)]
    );
  }
  return taskSelection(repo, change, next, source);
}

function retirementContext(record) {
  const reason = record.state === "superseded" ? `Change ${record.change} was superseded.`
    : `Retirement of ${record.change} requires review.`;
  const read = record.archive ? [record.archive] : [];
  return result(record.state, {source: "explicit", change: record.change, task: null},
    "none", read, [reason + " See `keel change status` for its disposition."]);
}

function resolveExplicit(repo, change, task, retirements) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(change)) {
    return blocked(`Invalid explicit change: ${change}`);
  }
  if (task && !/^\d+(?:\.\d+)+$/.test(task)) {
    return blocked(`Invalid explicit task: ${task}`);
  }
  if (retirements.has(change)) return retirementContext(retirements.get(change));
  // A pause is skipped by inference and never by explicit selection: the owner
  // has said which change they mean. It is still reported, because a session
  // resuming into a paused change should know that is what it is.
  const declaration = pauseDeclaration(repo, change);
  const paused = declaration && declaration.paused
    ? [
      `Explicitly selected change is paused: ${change} — ${declaration.reason}`
        + (declaration.since ? ` (since ${declaration.since})` : "")
        + ". Inference passes over it; you asked for it by name.",
    ]
    : [];
  if (!task) {
    const context = selectionForChange(repo, change, "explicit");
    context.warnings.push(...paused);
    return context;
  }

  const tasksPath = path.join(repo, "openspec", "changes", change, "tasks.md");
  if (!fs.existsSync(tasksPath)) {
    return blocked(`Explicit change does not exist: ${change}`);
  }
  const records = taskRecords(tasksPath);
  const record = records.find((candidate) => candidate.id === task);
  if (!record) {
    return blocked(`Explicit task does not exist: ${change}#${task}`);
  }
  if (record.complete) {
    return blocked(`Explicit task is already complete: ${change}#${task}`);
  }
  return taskSelection(repo, change, record, "explicit");
}

function activeChanges(repo, retirements) {
  const changesPath = path.join(repo, "openspec", "changes");
  if (!fs.existsSync(changesPath)) return [];
  return fs
    .readdirSync(changesPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "archive" && !retirements.has(entry.name))
    .map((entry) => entry.name)
    .sort();
}

// A change its owner deliberately stopped. Declared where the change lives,
// under a `keel:` key of the OpenSpec change config — namespaced because that
// file is OpenSpec's, and a bare `status:` would be a claim on a key OpenSpec
// may define differently. Read by inference and by nothing else: pausing says
// what to recommend, never what is allowed, so every gate behaves identically
// on a paused change and explicit selection still reaches it.
//
// A declaration that cannot be read leaves the change available and is
// reported. The alternative failure — a change silently dropped from inference
// because its config had a typo — is this defect pointed the other way.
// The entries of a change's top-level `keel:` block, an empty map when it has
// none, or `{ unreadable }` when the file cannot be read.
function keelBlock(repo, change) {
  const configPath = path.join(
    repo, "openspec", "changes", change, ".openspec.yaml"
  );
  const entries = new Map();
  if (!fs.existsSync(configPath)) return entries;
  let content;
  try {
    content = fs.readFileSync(configPath, "utf8");
  } catch {
    return { unreadable: "the file could not be read" };
  }
  // The indented body of a top-level `keel:` key: every following line that
  // starts with whitespace. Simpler and safer than a lookahead for the next
  // top-level key, which has to spell "end of input" as well.
  const block = content.match(/^keel:[ \t]*\r?\n((?:[ \t]+\S[^\n]*\r?\n?)*)/m);
  if (!block) return entries;
  for (const line of block[1].split(/\r?\n/)) {
    const match = line.match(/^\s+([A-Za-z_][A-Za-z0-9_-]*)\s*:\s*(.*)$/);
    if (match) entries.set(match[1].toLowerCase(), parseScalar(match[2]));
  }
  return entries;
}

function pauseDeclaration(repo, change) {
  const entries = keelBlock(repo, change);
  if (!(entries instanceof Map)) return entries;
  if (!entries.has("status")) return null;
  const status = String(entries.get("status") || "").toLowerCase();
  if (status !== "paused") {
    return { unreadable: `status: ${entries.get("status")}` };
  }
  return {
    paused: true,
    reason: entries.get("reason") || "no reason recorded",
    since: entries.get("since") || null,
  };
}

function pauseNote(change, declaration) {
  return (
    `Paused change not inferred: ${change} — ${declaration.reason}`
    + (declaration.since ? ` (since ${declaration.since})` : "")
    + ". Select it explicitly with `keel context --change "
    + `${change}\` if it is what you mean.`
  );
}

// Whose a change is (#241). A change declaring `owner: <role>` belongs to the
// worktree bound to that role (D1). With none, it belongs to another worktree
// whose branch has commits touching it beyond the default branch while this
// worktree's HEAD has none (D2) — committed history only, never dirty state.
// Returns null when the change belongs here.
function gitOutput(cwd, args) {
  const result = spawnSync("git", args, {
    cwd, encoding: "utf8", env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" },
  });
  return result.status === 0 ? String(result.stdout || "").trim() : null;
}

function ownershipFacts(repo) {
  let role = null;
  try {
    const store = require("./role-state");
    role = store.currentRole(store.locate(repo));
  } catch {
    role = null;
  }
  const facts = { role, base: null, worktrees: [], here: null };
  const top = gitOutput(repo, ["rev-parse", "--show-toplevel"]);
  if (!top) return facts;
  facts.here = fs.realpathSync(top);
  const remote = gitOutput(repo, ["symbolic-ref", "--quiet", "refs/remotes/origin/HEAD"]);
  if (remote) facts.base = remote.replace(/^refs\/remotes\//, "");
  else {
    facts.base = ["main", "master"].find(
      (branch) => gitOutput(repo, ["show-ref", "--verify", "--quiet", `refs/heads/${branch}`]) !== null
    ) || null;
  }
  const listed = gitOutput(repo, ["worktree", "list", "--porcelain"]) || "";
  let row = null;
  for (const line of listed.split("\n")) {
    if (line.startsWith("worktree ")) {
      row = { path: line.slice(9), branch: null };
      facts.worktrees.push(row);
    } else if (row && line.startsWith("branch ")) {
      row.branch = line.slice(7).replace(/^refs\/heads\//, "");
    }
  }
  return facts;
}

function commitsTouching(repo, base, ref, change) {
  const count = gitOutput(repo, ["rev-list", "--count", `${base}..${ref}`, "--", `openspec/changes/${change}`]);
  return count === null ? 0 : Number(count);
}

function belongsElsewhere(repo, change, facts) {
  const entries = keelBlock(repo, change);
  const owner = entries instanceof Map ? entries.get("owner") : null;
  if (owner) return owner === facts.role ? null : { owner: String(owner) };
  if (!facts.base || !facts.here) return null;
  if (commitsTouching(repo, facts.base, "HEAD", change) > 0) return null;
  for (const worktree of facts.worktrees) {
    let real = worktree.path;
    try {
      real = fs.realpathSync(worktree.path);
    } catch {
      continue;
    }
    if (real === facts.here || !worktree.branch) continue;
    if (commitsTouching(repo, facts.base, worktree.branch, change) > 0) {
      return { worktree: real, branch: worktree.branch };
    }
  }
  return null;
}

function elsewhereLine(entry) {
  const where = entry.owner
    ? `role ${entry.owner}`
    : `worktree ${entry.worktree} on branch ${entry.branch}`;
  return `Change ${entry.change} (${entry.status}) belongs to ${where}; it does not set this session's status.`;
}

// Inference over the changes that belong here, with the rest attached as
// context (#241 D3).
function inferContext(repo, retirements) {
  const changes = activeChanges(repo, retirements);
  if (changes.length === 0) return inferOwnContext(repo, changes);
  const facts = ownershipFacts(repo);
  const own = [];
  const elsewhere = [];
  for (const change of changes) {
    const placed = belongsElsewhere(repo, change, facts);
    if (!placed) {
      own.push(change);
      continue;
    }
    const compiled = selectionForChange(repo, change, "inferred");
    elsewhere.push({ change, status: compiled.storageOnly ? "storage-only" : compiled.status, ...placed });
  }
  if (!elsewhere.length) return inferOwnContext(repo, changes);
  const lines = elsewhere.map(elsewhereLine);
  let context;
  if (own.length === 0) {
    context = result("idle", null, "none", [], ["No active OpenSpec change belongs to this worktree.", ...lines]);
  } else {
    context = inferOwnContext(repo, own);
    if (context.status === "idle") context.reasons.push(...lines);
    else context.warnings.push(...lines);
  }
  context.elsewhere = elsewhere;
  return context;
}

function inferOwnContext(repo, changes) {
  if (changes.length === 0) {
    return result(
      "idle",
      null,
      "none",
      [],
      ["No active OpenSpec change was found."]
    );
  }
  const declarations = new Map(
    changes.map((change) => [change, pauseDeclaration(repo, change)])
  );
  const unreadable = [...declarations.entries()]
    .filter(([, declaration]) => declaration && declaration.unreadable)
    .map(([change, declaration]) =>
      `Keel configuration for ${change} is not a pause declaration `
        + `(${declaration.unreadable}); the change stays available to `
        + "inference. A pause is `keel:` with `status: paused` and a `reason:`."
    );
  const paused = changes.filter(
    (change) => declarations.get(change) && declarations.get(change).paused
  );
  const pauseNotes = paused.map(
    (change) => pauseNote(change, declarations.get(change))
  );
  const active = changes.filter((change) => !paused.includes(change));
  if (active.length === 0) {
    // "Nothing to do" and "everything here is deliberately on hold" are
    // different states, and the second is the one that tells a returning
    // session whether to un-pause something or start something new.
    return result(
      "idle",
      null,
      "none",
      [],
      [
        "Every active OpenSpec change is paused.",
        ...pauseNotes,
        ...unreadable,
      ]
    );
  }
  const contexts = active.map((change) => selectionForChange(repo, change, "inferred"));
  const storage = contexts.filter((context) => context.storageOnly);
  const candidates = contexts.filter((context) => !context.storageOnly);
  const warnings = [
    ...storage.map(
      (context) =>
        `Storage-only backlog ignored during inference: ${context.selection.change}.`
    ),
    ...pauseNotes,
    ...unreadable,
  ];
  if (candidates.length === 0) {
    return result(
      "idle",
      null,
      "none",
      storage.flatMap((context) => context.read),
      ["No actionable OpenSpec change was found.", ...pauseNotes, ...unreadable]
    );
  }
  if (candidates.length > 1) {
    return result(
      "ambiguous",
      null,
      "none",
      candidates.flatMap((context) => context.read),
      [
        "Multiple active OpenSpec changes are plausible: "
          + candidates
            .map((context) => context.selection?.change || context.read[0])
            .join(", "),
        ...pauseNotes,
        ...unreadable,
      ]
    );
  }
  const context = candidates[0];
  context.warnings.push(...warnings);
  return context;
}

function parseScalar(value) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
    || (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function readHandoff(repo) {
  const handoffPath = path.join(repo, "keel", "HANDOFF.md");
  if (!fs.existsSync(handoffPath)) return null;

  const buffer = fs.readFileSync(handoffPath);
  let content;
  try {
    content = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    throw new Error("keel/HANDOFF.md is not valid UTF-8.");
  }
  if (!content.startsWith("---\n") && !content.startsWith("---\r\n")) {
    return { kind: "legacy", path: handoffPath };
  }

  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  if (!match) {
    throw new Error("keel/HANDOFF.md has unterminated YAML front matter.");
  }
  if (match[2].trim()) {
    return {
      kind: "invalid",
      path: handoffPath,
      reason: "HANDOFF v1 must not contain body content.",
    };
  }

  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const field = line.match(/^([A-Za-z][A-Za-z0-9_-]*):\s*(.*?)\s*$/);
    if (!field) {
      throw new Error("keel/HANDOFF.md contains invalid YAML front matter.");
    }
    if (Object.prototype.hasOwnProperty.call(fields, field[1])) {
      return {
        kind: "invalid",
        path: handoffPath,
        reason: `HANDOFF v1 repeats field: ${field[1]}`,
      };
    }
    fields[field[1]] = parseScalar(field[2]);
  }

  if (fields.schema !== "keel-handoff/v1") {
    return fields.schema
      ? {
          kind: "invalid",
          path: handoffPath,
          reason: `Unsupported HANDOFF schema: ${fields.schema}`,
        }
      : { kind: "legacy", path: handoffPath };
  }
  const expected = ["schema", "owner", "action", "reason"];
  const extras = Object.keys(fields).filter((key) => !expected.includes(key));
  const missing = expected.filter((key) => !fields[key]);
  if (extras.length > 0 || missing.length > 0) {
    const details = [];
    if (missing.length > 0) details.push(`missing ${missing.join(", ")}`);
    if (extras.length > 0) details.push(`unexpected ${extras.join(", ")}`);
    return {
      kind: "invalid",
      path: handoffPath,
      reason: `Invalid HANDOFF v1 fields: ${details.join("; ")}`,
    };
  }
  if (!NEXT_ACTIONS.has(fields.action) || fields.action === "none") {
    return {
      kind: "invalid",
      path: handoffPath,
      reason: `Unsupported HANDOFF action: ${fields.action}`,
    };
  }
  return { kind: "v1", path: handoffPath, fields };
}

function resolveHandoff(repo, handoff, retirements) {
  const read = [relativePath(repo, handoff.path)];
  if (handoff.kind === "legacy") {
    return result(
      "blocked",
      null,
      "none",
      read,
      [
        "Legacy HANDOFF is preserved; migrate it explicitly to keel-handoff/v1 "
          + "or clear it with keel context --clear-handoff.",
      ]
    );
  }
  if (handoff.kind === "invalid") {
    return result("blocked", null, "none", read, [handoff.reason]);
  }

  const owner = handoff.fields.owner.match(
    /^openspec\/changes\/([A-Za-z0-9][A-Za-z0-9._-]*)\/(proposal|design|tasks)\.md(?:#(.+))?$/
  );
  if (!owner) {
    return result(
      "blocked",
      null,
      "none",
      read,
      [`HANDOFF owner is not a supported OpenSpec pointer: ${handoff.fields.owner}`]
    );
  }
  const [, change, artifact, anchor] = owner;
  if (retirements.has(change)) return retirementContext(retirements.get(change));
  const ownerPath = path.join(
    repo,
    "openspec",
    "changes",
    change,
    `${artifact}.md`
  );
  if (!fs.existsSync(ownerPath)) {
    return result(
      "blocked",
      null,
      "none",
      read,
      [`HANDOFF owner is missing: ${handoff.fields.owner}`]
    );
  }

  let task = null;
  if (artifact === "tasks" && anchor && /^\d+(?:\.\d+)+$/.test(anchor)) {
    task = anchor;
    const record = taskRecords(ownerPath).find((candidate) => candidate.id === task);
    if (!record) {
      return result(
        "blocked",
        null,
        "none",
        read,
        [`HANDOFF task owner is missing: ${handoff.fields.owner}`]
      );
    }
    if (record.complete) {
      return result(
        "blocked",
        null,
        "none",
        read,
        [`HANDOFF task owner is already complete: ${handoff.fields.owner}`]
      );
    }
    const selection = taskSelection(
      repo,
      change,
      record,
      "handoff",
      handoff.fields.action
    );
    selection.read = [...selection.read, ...read];
    if (selection.status !== "ready") {
      return selection;
    }
    selection.reasons.push(handoff.fields.reason);
    return selection;
  }
  if (
    ["task-start", "task-complete"].includes(handoff.fields.action)
    && task === null
  ) {
    return result(
      "blocked",
      null,
      "none",
      read,
      [`HANDOFF action ${handoff.fields.action} requires a numeric task anchor.`]
    );
  }

  return result(
    "ready",
    { source: "handoff", change, task },
    handoff.fields.action,
    [relativePath(repo, ownerPath), ...read],
    [handoff.fields.reason]
  );
}

function gitWarnings(repo) {
  // `-z`, so a non-ASCII path is reported as the filesystem spells it rather
  // than as the octal escape Git produces in every other form. The gate's
  // `gitPaths` reads the same way, for the same reason.
  const git = spawnSync(
    "git",
    ["status", "--porcelain=v1", "-z", "--untracked-files=all"],
    { cwd: repo, encoding: "utf8" }
  );
  if (git.error || git.status !== 0 || !git.stdout.trim()) return [];
  // Each record is `XY <path>`; a rename or copy adds a second bare field for
  // its other endpoint, which carries no status prefix to strip.
  const fields = git.stdout.split("\0").filter(Boolean);
  const paths = [];
  for (let index = 0; index < fields.length; index += 1) {
    const record = fields[index];
    paths.push(record.slice(3));
    if (record[0] === "R" || record[0] === "C") {
      index += 1;
      if (index < fields.length) paths.push(fields[index]);
    }
  }
  return paths.length > 0
    ? [`Working tree has uncommitted paths (selection-neutral): ${paths.join(", ")}`]
    : [];
}

function localOnlyWarning(repo) {
  let found;
  try {
    found = require("./sync").status(repo);
  } catch {
    return null;
  }
  if (!found.hasRemote || !found.localOnly) return null;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const parts = [];
  if (found.branches.length) parts.push(plural(found.branches.length, "local-only branch", "local-only branches"));
  if (found.worktrees.length) parts.push(plural(found.worktrees.length, "worktree with uncommitted or unpushed work", "worktrees with uncommitted or unpushed work"));
  if (found.stashes.length) parts.push(plural(found.stashes.length, "stash entry", "stash entries"));
  return `Only on this machine (selection-neutral, from local refs): ${parts.join(", ")}; \`keel sync status\` lists them with their fixes.`;
}

// Under `sync: lock: true` a task waits for this device to hold the branch's
// lock (#526 D15): the next action becomes taking it, read from the last
// fetched lock ref, never the network. Status and selection stay.
function lockNextAction(repo, context) {
  if (!context.nextAction || !["task-start", "task-complete"].includes(context.nextAction.kind)) return;
  const run = (args) => {
    const r = spawnSync("git", args, { cwd: repo, encoding: "utf8", env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } });
    return r.status === 0 ? String(r.stdout || "").trim() : "";
  };
  const branch = run(["symbolic-ref", "--quiet", "--short", "HEAD"]);
  if (!branch) return;
  const lockModule = require("./lock");
  const sha = run(["rev-parse", "--verify", "--quiet", `${lockModule.LOCK_PREFIX}${branch}`]);
  const lock = sha ? lockModule.parseLock(repo, sha) : null;
  let device = null;
  try {
    device = lockModule.existingDeviceId(require("./role-state").locate(repo));
  } catch {
    device = null;
  }
  const now = Date.now();
  if (lock && lock.state === "held" && device && lock.device === device && now <= Date.parse(lock.expires || "")) return;
  context.nextAction = { kind: "lock-acquire", command: `keel lock acquire --branch ${branch}` };
  context.reasons.push(lock
    ? `The branch lock of ${branch}, as last fetched, is ${lock.state} by ${lock.holder} (expires ${lock.expires || "unknown"}), not held by this device; sync: lock: true needs it before a task.`
    : `Branch ${branch} has no lock as last fetched; sync: lock: true needs this device to hold it before a task.`);
}

// A session whose bound chat role is listed in `read_only_roles:` owns no
// change, so it gets one idle line instead of candidates (#246 D4).
function readOnlyContext(repo, readOnly) {
  if (!readOnly.roles.length) return null;
  let role = null;
  try {
    const store = require("./role-state");
    const where = store.locate(repo);
    role = store.isShared(where) ? store.boundRole(where) : store.currentRole(where);
  } catch {
    role = null;
  }
  if (!role || !readOnly.roles.includes(role)) return null;
  const context = result("idle", null, "none", [], [
    `Read-only session: role ${role} is listed in keel/config.yaml read_only_roles, so no change is selected.`,
  ]);
  context.readOnly = { role };
  return context;
}

function resolveContext(repo, options) {
  let context;
  const readOnly = readReadOnlyRoles(repo);
  const retirements = require("./change-retirement").decisions(repo);
  if (options.change) {
    context = resolveExplicit(repo, options.change, options.task, retirements);
  } else {
    const handoff = readHandoff(repo);
    context = handoff
      ? resolveHandoff(repo, handoff, retirements)
      : readOnlyContext(repo, readOnly) || inferContext(repo, retirements);
  }
  if (retirements.size) context.superseded = [...retirements.values()].map(({change, state, archive}) => ({change, state, archive}));
  if (readOnly.message) context.warnings.push(readOnly.message);
  // The chat role is the session's identity (#245): other sessions address it
  // by role, and Keel cannot see the host's session title. A worktree with no
  // role while others here have one is reminded; a repository that uses no
  // roles hears nothing.
  // An idle session gets a pointer at what its branch was working on (#278):
  // Git alone, a separate field, never a reason or a selection.
  if (context.status === "idle") {
    try {
      const { branchIssues, defaultBranch } = require("./worktrees");
      const base = defaultBranch(repo);
      const branch = gitOutput(repo, ["symbolic-ref", "--short", "-q", "HEAD"]);
      // `origin/main` and `main` are the same default branch here.
      const onDefault = base && branch && base.replace(/^[^/]+\//, "") === branch;
      const issues = base && branch && branch !== base && !onDefault ? branchIssues(repo, base, 5) : [];
      if (issues.length) context.recent = { issues, range: `${base}..${branch}` };
    } catch {
      // A pointer that cannot be read is simply absent.
    }
  }
  context.role = null;
  try {
    const store = require("./role-state");
    const where = store.locate(repo);
    if (store.isShared(where)) context.sharedRole = true;
    try {
      const count = require("./worktree-notes").list(where).length;
      if (count) context.notes = {count, command: "keel note list"};
    } catch {
      // An unavailable advisory store cannot change the task or its permissions.
    }
    if (where) {
      try {
        const count = require("./delivery-goals").dueCount(where);
        if (count) context.goalAlerts = {count, command: "keel workflow goal alerts"};
      } catch {
        context.warnings.push("Delivery goal alerts are unavailable. Check `keel workflow goal alerts`.");
      }
      try {
        const closeout = require("./delivery-closeout").pending(where);
        if (closeout) context.deliveryCloseout = closeout;
      } catch {
        context.warnings.push("Delivery closeout is unavailable. Check `keel workflow closeout check`.");
      }
      try {
        const status = require("./protocol-upgrade").contextStatus(where);
        if (status) context.protocolUpgrade = status;
      } catch {
        context.warnings.push("The reviewed protocol plan is unavailable. Check `keel protocol status`.");
      }
    }
    context.role = store.boundRole(where);
    if (where) {
      const override = (process.env.KEEL_CHAT_ROLE || process.env.KEEL_MAIL_ROLE || "").trim();
      if (override && override !== context.role && store.validName(override)) context.processRole = override;
      if (context.role || context.processRole || Object.keys(store.readRoles(where.root)).length) {
        context.workspace = {
          path: where.worktree,
          branch: gitOutput(where.worktree, ["symbolic-ref", "--short", "-q", "HEAD"]),
        };
      }
    }
    Object.assign(context, store.guideFor(where, context.role));
    if (!context.role) {
      const bound = Object.keys(store.readRoles(where.root)).some(worktree => worktree !== where.worktree);
      if (bound) {
        context.warnings.push("This worktree has no bound role. Use `keel role --set <name>` to bind one.");
        context.roleReminder = true;
      }
    }
  } catch {
    if (context.sharedRole) context.warnings.push("Invalid shared role. Check original binding.");
    context.role = null;
  }
  // The language every message to the owner is in (#305 D3).
  const language = readOwnerLanguage(repo);
  if (language.message) context.warnings.push(language.message);
  if (language.tag) {
    context.ownerLanguage = language.tag;
    context.ownerLanguageRule = ownerLanguageRule(language.tag);
  }
  // `sync:` (#526 D11): reported when in force, named when unreadable.
  const syncDeclaration = readSyncDeclaration(repo);
  if (syncDeclaration.message) context.warnings.push(syncDeclaration.message);
  if (syncDeclaration.declared) {
    context.sync = { lock: syncDeclaration.lock, ttl: syncDeclaration.ttl, ttlSeconds: syncDeclaration.ttlSeconds };
  }
  context.warnings.push(...gitWarnings(repo));
  // The startup hook needs task authority, not the separate whole-repo inventory.
  if (process.env.KEEL_CONTEXT_PROJECTION !== "session-start") {
    const localOnly = localOnlyWarning(repo);
    if (localOnly) context.warnings.push(localOnly);
  }
  if (syncDeclaration.lock) lockNextAction(repo, context);
  // A broken `authorize:` declaration is otherwise reported only by
  // `keel --doctor`, an explicitly-invoked diagnostic — surfaced here too so a
  // session that runs `keel context` first (per `AGENTS.md`) learns the
  // declaration authorizes nothing without a separate call (#93).
  const authorization = readStandingAuthorization(repo);
  if (authorization.unknown.length > 0) {
    context.warnings.push(authorization.message);
  }
  // Routing is the first decision of a session and the only durable rule with
  // no gate behind it, so a project's declared exceptions are reported here —
  // the one surface the protocol already requires an agent to read before
  // deciding anything. Reported only when a declaration exists: a line printed
  // every session for the repositories that declared nothing is a line a reader
  // learns to skip (#131).
  const routing = readFullModePaths(repo);
  if (routing.unreadable.length > 0) {
    // The other declarations in this file fail closed, and closed for them
    // means *less proceeds without a human* — `authorize:` authorizes nothing,
    // `triage:` admits nothing. The shared principle is to fail toward more
    // scrutiny, and for a declaration whose whole purpose is to add process,
    // more scrutiny is more Full mode. Reporting the entries it could read
    // would let a typo silently lower the floor, which is the outcome the
    // one-directional design exists to prevent.
    context.routing = [];
    context.routingUnreadable = true;
    context.warnings.push(fullModePathsUnreadableMessage(routing.unreadable));
  } else {
    context.routing = routing.paths;
  }
  // Reported every session, declared or not, unlike `full_mode_paths` above:
  // the default is the one a reader most needs to see, because a repository
  // that declared nothing is loading guidance it may not want and has no other
  // surface that would tell it so.
  // Reported only when declared, like `full_mode_paths`: an absent declaration
  // changes nothing, and Keel cannot know how an undeclared repository merges,
  // so it must not print a line that implies it does.
  const merge = readMergeDeclaration(repo);
  if (merge.declared && merge.unknown.length === 0) context.merge = merge;
  if (merge.unknown.length > 0) context.warnings.push(merge.message);
  const executor = readExecutorTier(repo);
  context.executorTier = executor.tier;
  if (executor.unknown.length > 0) context.warnings.push(executor.message);

  const protocol = context.protocolUpgrade ? null : protocolRefresh(repo, keelVersion(), authorization);
  if (protocol) context.protocol = protocol;
  // Set here rather than by the caller, so every consumer of the projection —
  // text, JSON, and any host reading it — carries the version without having
  // to know to add it.
  context.keel = keelVersion();
  return context;
}

// The managed block is the one piece of a release a plugin update cannot
// carry: it lives in each repository and moves only when `keel --install`
// runs there (#164). The stamp is read in the SessionStart hook's order.
function stampedProtocol(repo) {
  for (const name of ["AGENTS.md", "CLAUDE.md"]) {
    try {
      const text = fs.readFileSync(path.join(repo, name), "utf8");
      const match = text.match(protocolMarker);
      if (match) return { version: match[1], file: name };
    } catch {
      // Absent is not older.
    }
  }
  return null;
}

// The target the installer left behind. `CLAUDE.md` carries the managed
// import only on the Claude target, and only OpenCode writes project commands
// under `.opencode/`. A Codex install writes neither: OpenSpec 1.13 puts its
// skills under `.agents/skills`, and 1.6 put its commands in CODEX_HOME, so a
// managed `AGENTS.md` with neither surface beside it is what a Codex install
// leaves.
function installedTarget(repo) {
  try {
    if (/<!--\s*keel:start/.test(fs.readFileSync(path.join(repo, "CLAUDE.md"), "utf8"))) {
      return "claude";
    }
  } catch {
    // No CLAUDE.md: not the Claude target.
  }
  if (fs.existsSync(path.join(repo, ".opencode", "commands"))) return "opencode";
  return "codex";
}

function protocolRefresh(repo, running, authorization) {
  if (isKeelSourceRepo(repo)) return null;
  const stamped = stampedProtocol(repo);
  if (!stamped || !(compareReleaseVersions(stamped.version, running) < 0)) return null;
  return {
    stamped: stamped.version,
    keel: running,
    file: stamped.file,
    command: `keel --install --target ${installedTarget(repo)}`,
    authorized: authorization.scopes.has("protocol-refresh"),
    deferred: guardHolds(repo),
  };
}

function renderProtocol(protocol) {
  const head = `Protocol: ${protocol.file} is stamped ${protocol.stamped}, older than `
    + `Keel ${protocol.keel}; refresh with \`${protocol.command}\``;
  if (protocol.deferred) {
    return `${head} — deferred while a task's write guard is active, because `
      + "the refresh writes outside the task's Touch";
  }
  return protocol.authorized
    ? `${head} — standing-authorized (authorize: protocol-refresh); run it `
      + "before other work and leave the diff uncommitted: the authorization "
      + "covers the refresh, and committing it is a separate action"
    : `${head} — ask before running it; keel/config.yaml does not `
      + "standing-authorize protocol-refresh";
}

// The version comparison has to survive a runtime too old to contain it. The
// SessionStart check shipped in 5.9.0, so a plugin older than that carries no
// check at all, and its silence is indistinguishable from three versions
// agreeing — measured 2026-08-02 with plugin 5.7.1, CLI 5.7.0, and protocol
// 5.12.0, where nothing was reported. An absent mechanism cannot announce
// itself, so the answer is not another check inside the plugin: the version
// rides on the surface the protocol already requires an agent to read, and
// `AGENTS.md` — which is read from the working tree and therefore cannot be
// stale — asks for it to be reported beside the version the repository
// declares.
function keelVersion() {
  try {
    return require(path.join(__dirname, "..", "..", "package.json")).version;
  } catch {
    return "unknown";
  }
}

function renderContext(result) {
  const lines = [
    // First, because it is the provenance of everything under it. A result
    // that does not say which Keel produced it cannot be compared to anything.
    `Keel: ${result.keel || keelVersion()}`,
    `Keel context: ${result.status}`,
    `Next action: ${result.nextAction.kind}`,
  ];
  if (result.notes) lines.push(`Local notes (${result.notes.count}): keel note list`);
  if (result.goalAlerts) lines.push(`Delivery goal alerts (${result.goalAlerts.count}): ${result.goalAlerts.command}`);
  if (result.deliveryCloseout) {
    const {count, busy, command} = result.deliveryCloseout;
    lines.push(`Delivery closeout (${count} tracked${busy ? ", journal busy or interrupted" : ""}): ${command}`);
  }
  if (result.superseded?.length) lines.push(`Change retirements (${result.superseded.length}): keel change status`);
  if (result.protocolUpgrade) {
    const {protocol, target, state, reason} = result.protocolUpgrade;
    lines.push(`Protocol upgrade: disk ${protocol || "unknown"}, target ${target}, ${state}${reason ? ` (${reason})` : ""}. See \`keel protocol status\`.`);
  }
  if (result.workspace) {
    const {path: root, branch} = result.workspace;
    lines.push(`Checkout: ${JSON.stringify(root)} (${branch || "detached"}), role: ${result.role || "none"}`);
    if (result.processRole) lines.push(`Process role differs: ${result.processRole}`);
  }
  if (result.guideError) lines.push(result.guideError);
  if (result.guide) lines.push(`Project guide: ${result.guide}`);
  if (result.nextAction.command) {
    lines.push(`Run: ${result.nextAction.command}`);
  }
  if (result.selection) {
    lines.push(
      `Selection: ${result.selection.change}`
        + (result.selection.task ? `#${result.selection.task}` : "")
        + ` (${result.selection.source})`
    );
  }
  if (result.routingUnreadable) {
    lines.push(
      "Routing: every change routes Full until keel/config.yaml's "
        + "full_mode_paths is corrected"
    );
  }
  for (const entry of result.routing || []) {
    lines.push(`Routing: ${entry.path} always routes Full — ${entry.reason}`);
  }
  if (result.merge) {
    lines.push(
      result.merge.kind === "repository"
        ? `Merge: repository — the default branch merges when ${result.merge.check} `
          + "passes; no human reviews before merge, so that check is the last gate"
        : `Merge: ${result.merge.kind} — a person merges into the default branch`
    );
  }
  if (result.executorTier) {
    lines.push(
      `Executor tier: ${result.executorTier} — affects which skill guidance is `
        + "read and nothing else; no gate, criterion, evidence requirement, or "
        + "Review changes with it"
    );
  }
  if (result.protocol) lines.push(renderProtocol(result.protocol));
  for (const reason of result.reasons) lines.push(`Reason: ${reason}`);
  for (const warning of result.warnings) lines.push(`Warning: ${warning}`);
  return `${lines.join("\n")}\n`;
}

module.exports = {
  renderContext,
  resolveContext,
};
