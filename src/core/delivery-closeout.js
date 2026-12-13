"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const {spawnSync} = require("node:child_process");
const {parseArgs, isDeepStrictEqual} = require("node:util");
const store = require("./role-state");
const github = require("./delivery-closeout-github");

const ID = /^[0-9a-f]{64}$/;
const SHA = /^[0-9a-f]{40}$/;
const KEY = /^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$/;
const ISSUE = /^[a-z0-9][a-z0-9-]*\/[a-z0-9_.-]+#[1-9][0-9]{0,14}$/;
const DISPOSITIONS = ["active", "deferred", "duplicate", "superseded"];
const HELP = [
  "keel workflow closeout track --file <package.json>",
  "keel workflow closeout check [--id <id>] [--dry-run]",
  "keel workflow closeout recover --id <id> [--ack <risk-id>]",
  "keel workflow closeout disposition --id <id> --state <active|deferred|duplicate|superseded> --reference <decision>",
  "keel workflow closeout close --id <id> [--dry-run | --confirm <digest>]",
  "All commands accept --repo <path> and --json. Check and dry-run never update the journal or tracker.",
].join("\n");

const journal = where => path.join(where.root, "delivery-closeout.json");
const digest = value => crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex");

function git(cwd, ...args) {
  const result = spawnSync("git", args, {cwd, encoding: "utf8", timeout: 10000,
    maxBuffer: 4 * 1024 * 1024, env: {...process.env, GIT_OPTIONAL_LOCKS: "0"}});
  if (result.error || result.status !== 0) throw Error(`Git evidence unavailable (${args[0]})`);
  return result.stdout;
}

function matching(value, pattern, field) {
  if (typeof value !== "string" || !pattern.test(value)) throw Error(`invalid ${field}`);
  return value;
}

function text(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 1000 || /[\x00-\x1f\x7f]/.test(value)) {
    throw Error(`invalid ${field}`);
  }
  return value.trim();
}

function issueRef(value) {
  const reference = matching(value?.toLowerCase?.(), ISSUE, "GitHub reference (owner/repo#number)");
  if (/\/(?:\.|\.\.)#/.test(reference)) throw Error("invalid repository");
  return reference;
}

function items(value = [], field) {
  if (!Array.isArray(value) || value.length > 20) throw Error(`invalid ${field}`);
  return value;
}

function unique(values, field) {
  if (new Set(values).size !== values.length) throw Error(`duplicate ${field}`);
}

function refName(where, value) {
  const ref = matching(value, /^refs\/[!-~]+$/, "Git ref");
  git(where.worktree, "check-ref-format", ref);
  return ref;
}

function packageFrom(where, data) {
  const issue = issueRef(data.issue);
  const task = matching(data.task, KEY, "task");
  const candidate = matching(data.candidate, SHA, "candidate commit");
  const prs = items(data.prs, "prs").map(value => {
    const target = text(value.target, "target branch");
    refName(where, `refs/heads/${target}`);
    return {pr: issueRef(value.pr), target, head: matching(value.head, SHA, "PR candidate commit")};
  });
  if (prs[0]?.head !== candidate) throw Error("the primary PR must track the package candidate");
  unique(prs.map(value => value.pr), "PR");
  const related = items(data.related, "related").map(value => {
    const other = issueRef(value.issue);
    const state = matching(value.state, /^(open|closed)$/, "required related issue state");
    if (other === issue) throw Error("the original issue cannot depend on itself");
    return {issue: other, state};
  });
  unique(related.map(value => value.issue), "related issue");
  const refs = items(data.refs, "refs").map(value => refName(where, value));
  unique(refs, "ref");
  const change = data.change === null ? null : matching(data.change, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, "OpenSpec change or null");
  return {issue, task, candidate, prs, related, refs, change,
    owner: text(data.owner, "owner"), trigger: text(data.trigger, "trigger"),
    goal: matching(data.goal, KEY, "goal"), attempt: matching(data.attempt, KEY, "original attempt")};
}

function read(where) {
  let bytes;
  try { bytes = fs.readFileSync(journal(where), "utf8"); }
  catch (error) {
    if (error.code === "ENOENT") return {schema: 1, records: {}};
    throw error;
  }
  const state = JSON.parse(bytes);
  if (state?.schema !== 1 || !state.records || Array.isArray(state.records) || typeof state.records !== "object" ||
      Object.entries(state.records).some(([id, row]) => !ID.test(id) || row.id !== id ||
        !Array.isArray(row.acknowledged) || !DISPOSITIONS.includes(row.disposition?.state) ||
        !Number.isFinite(row.trackedAt) || row.id !== digest([row.package.issue, row.package.task, row.package.candidate]))) {
    throw Error("unrecognized delivery closeout journal");
  }
  return state;
}

async function locked(where, action) {
  fs.mkdirSync(where.root, {recursive: true});
  const lock = journal(where) + ".lock";
  try { fs.mkdirSync(lock, {mode: 0o700}); }
  catch (error) {
    if (error.code === "EEXIST") throw Error("closeout journal is busy or interrupted; run closeout check");
    throw error;
  }
  try {
    const state = read(where);
    const original = JSON.stringify(state);
    const save = () => store.writeJsonAtomic(where, journal(where), state);
    let savedDurably = false;
    const result = await action(state, () => {
      save();
      for (const file of [journal(where), where.root]) {
        const fd = fs.openSync(file, "r");
        try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
      }
      savedDurably = true;
    });
    if (!savedDurably && JSON.stringify(state) !== original) save();
    return result;
  } finally { fs.rmdirSync(lock); }
}

function get(state, id) {
  matching(id, ID, "package id");
  const record = state.records[id];
  if (!record) throw Error("unknown closeout package");
  return record;
}

function protectedRefs(where) {
  const declaration = require("./config").readBranchesDeclaration(where.worktree);
  if (declaration.message) throw Error("branch retention policy is unavailable");
  return declaration.keep.map(require("./branches").globRegExp);
}

function resources(where, pkg) {
  if (!pkg.refs.length) return [];
  const kept = protectedRefs(where);
  const current = git(where.worktree, "for-each-ref", "--format=%(refname)").trim().split("\n");
  const worktrees = require("./worktrees").listWorktrees(where.worktree);
  return pkg.refs.map(ref => {
    if (!current.includes(ref)) return {ref, state: "absent"};
    const branch = ref.startsWith("refs/heads/") ? ref.slice(11) : null;
    const owners = worktrees.filter(entry => branch && entry.branch === branch).map(entry => ({
      path: entry.path,
      dirty: git(entry.path, "status", "--porcelain=v1", "--untracked-files=normal").length > 0,
    }));
    const retain = branch && kept.some(pattern => pattern.test(branch));
    return {ref, state: retain ? "retained" : owners.length ? "checked-out" : "remaining", worktrees: owners};
  });
}

function openspec(where, pkg) {
  if (pkg.change === null) return {state: "not-applicable"};
  const active = `openspec/changes/${pkg.change}`;
  const cwd = where.worktree;
  const folders = fs.readdirSync(path.join(cwd, "openspec/changes"), {withFileTypes: true});
  if (!folders.some(item => item.isDirectory() && item.name === pkg.change)) {
    const archive = path.join(cwd, "openspec/changes/archive");
    const archived = fs.existsSync(archive) && fs.readdirSync(archive).some(name =>
      /^\d{4}-\d{2}-\d{2}-/.test(name) && name.slice(11) === pkg.change);
    return {state: archived ? "archived-needs-original-evidence" : "missing", change: pkg.change};
  }
  const paths = [active, "openspec/config.yaml", "openspec/config.yml", "openspec/schemas", "keel/config.yaml"];
  if (git(cwd, "diff", "--no-ext-diff", "--name-only", pkg.candidate, "--", ...paths).trim() ||
      git(cwd, "ls-files", "--others", "--", ...paths).trim()) {
    return {state: "candidate-evidence-changed", change: pkg.change};
  }
  const {runGate} = require("./gates");
  const options = {change: pkg.change, task: pkg.task};
  const task = runGate(cwd, "task-complete", options);
  const change = runGate(cwd, "change-close", {change: pkg.change, closeAction: "sync"});
  return {state: task.status === "pass" && change.status === "pass" ? "verified" : "gates-incomplete",
    change: pkg.change, task: task.status, close: change.status};
}

async function readEvidence(operation, local = false) {
  try { return await operation(); }
  catch (error) { return {state: "unknown", ...(local ? {reason: error.message} : {})}; }
}

async function inspect(where, record, observe) {
  const {package: pkg} = record;
  const cwd = where.worktree;
  const [issue, prs, related, goal, spec, refs] = await Promise.all([
    readEvidence(() => github.issue(cwd, pkg.issue)),
    Promise.all(pkg.prs.map(async pr => ({...pr, ...await readEvidence(() => github.merge(cwd, pr))}))),
    Promise.all(pkg.related.map(async link => ({
      ...await readEvidence(() => github.issue(cwd, link.issue)), issue: link.issue, expected: link.state,
    }))),
    readEvidence(() => require("./delivery-goals").closeoutEvidence(where, pkg.goal, pkg.attempt, observe)),
    readEvidence(() => openspec(where, pkg), true),
    readEvidence(() => resources(where, pkg), true),
  ]);
  const failures = [];
  const needs = [];
  const reopened = issue.state === "open" &&
    (issue.reason === "reopened" || record.lastIssue?.state === "closed" || Boolean(record.reopenedAt));
  if (issue.state === "unknown") failures.push("issue-unverified");
  if (reopened) failures.push("issue-reopened");
  if (record.close && record.close.state !== "confirmed") failures.push("close-request-unverified");
  for (const pr of prs.filter(pr => pr.state !== "landed")) failures.push(`pr:${pr.pr}:${pr.state}`);
  for (const link of related.filter(link => link.state !== link.expected)) failures.push(`related:${link.issue}:${link.state}`);
  if (!["verified", "not-applicable"].includes(spec.state)) failures.push(`openspec:${spec.state}`);
  if (!Array.isArray(refs)) failures.push("resources-unverified");
  for (const ref of Array.isArray(refs) ? refs.filter(ref => ref.state === "remaining" || ref.state === "checked-out") : []) {
    needs.push(`resource:${ref.ref}:${ref.state}`);
  }
  const acceptanceReference = `closeout:${record.id}`;
  const accepted = goal.acceptance?.evidence === acceptanceReference;
  if (goal.receipt !== "available") needs.push("original-receipt-unavailable");
  if (!accepted) needs.push("candidate-acceptance-missing");
  const ready = failures.length === 0 && goal.receipt === "available" && accepted;
  const active = record.disposition.state === "active";
  const suspectClosure = active && issue.state === "closed" && (!ready || issue.reason !== "completed");
  if (suspectClosure) failures.push("closed-without-verified-acceptance");
  if (ready && active && issue.state === "open") needs.push("issue-open-after-delivery");
  const status = !active ? record.disposition.state : failures.length ? "blocked" : ready ? "delivered" : "awaiting-acceptance";
  const risks = (active ? [...failures, ...needs] : failures).map(reason => {
    const id = digest([record.id, reason]);
    return {id, reason, owner: pkg.owner, trigger: pkg.trigger, acknowledged: record.acknowledged.includes(id)};
  });
  return {id: record.id, issue: pkg.issue, task: pkg.task, candidate: pkg.candidate,
    owner: pkg.owner, trigger: pkg.trigger, trackedAt: record.trackedAt, status, disposition: record.disposition,
    acceptanceReference, evidence: {issue, prs, related, goal, openspec: spec, resources: refs}, suspectClosure,
    eligibleForClosePreview: ready && active && issue.state === "open" && !record.close,
    close: record.close ?? null, risks};
}

async function planClose(where, state, id, observe) {
  const record = get(state, id);
  const report = await inspect(where, record, observe);
  const refuse = reason => ({decision: "refused", reason, report});
  if (!report.eligibleForClosePreview) return refuse("delivery or issue state is not ready");
  const other = Object.values(state.records).find(entry => entry.id !== id &&
    entry.package.issue === record.package.issue && (entry.close || entry.disposition.state === "active"));
  if (other) return refuse("another package for this issue is active or has a close journal");
  const repo = record.package.issue.split("#")[0];
  const policy = await readEvidence(() => github.targetPolicy(where.worktree, repo));
  if (policy.state === "unknown") return refuse("target repository authorization is unavailable");
  const role = store.boundRole(where);
  const {readStandingAuthorization, roleMatches} = require("./config");
  const authorization = readStandingAuthorization(where.worktree, {role, configText: policy.content});
  if (!authorization.entries.some(entry => entry.action === "issue-close" &&
    entry.scope.toLowerCase() === repo && (!entry.role || roleMatches(entry.role, role)))) {
    return refuse("target repository has no matching issue-close authorization");
  }
  const authority = {repo, branch: policy.branch, config: policy.blob, role};
  return {decision: "preview", confirm: digest({id, authority, evidence: report.evidence}), authority, report};
}

async function confirmClose(where, id, confirmation, observe) {
  matching(confirmation, ID, "confirmation digest");
  return locked(where, async (state, persist) => {
    const plan = await planClose(where, state, id, observe);
    if (plan.decision !== "preview") throw Error(plan.reason);
    if (plan.confirm !== confirmation) throw Error("closeout confirmation is stale; review the new preview");
    const record = get(state, id);
    const previous = plan.report.evidence.issue;
    const latest = await readEvidence(() => github.issue(where.worktree, record.package.issue));
    if (!isDeepStrictEqual(previous, latest)) throw Error("issue changed during confirmation; review the new preview");
    record.close = {state: "pending", intent: confirmation, at: Date.now(), previous, authority: plan.authority};
    // A process or machine can disappear during the request. Persist an intent
    // before sending it, and refuse all automatic retries of this issue.
    persist();
    const requested = await readEvidence(() => github.close(where.worktree, record.package.issue));
    const readback = await readEvidence(() => github.issue(where.worktree, record.package.issue));
    const confirmed = requested.state === "closed" && readback.state === "closed" &&
      readback.reason === "completed" && requested.closedAt === readback.closedAt;
    record.close = {...record.close, state: confirmed ? "confirmed" : "unverified", readback};
    if (readback.state !== "unknown") record.lastIssue = readback;
    persist();
    return {decision: confirmed ? "closed" : "unverified", issue: record.package.issue, readback};
  });
}

function summarize(reports, busy) {
  const waiting = reports.filter(report => report.disposition.state === "active" &&
    (report.status !== "delivered" || report.evidence.issue.state !== "closed" ||
      report.evidence.resources.some?.(ref => !["retained", "absent"].includes(ref.state))));
  return {reports, busy, alerts: reports.flatMap(report => report.risks.filter(risk => !risk.acknowledged)),
    metrics: {remaining: waiting.length, oldestWaitingMs: waiting.length
      ? Math.max(0, Date.now() - Math.min(...waiting.map(report => report.trackedAt))) : null,
    closedWithoutVerifiedEvidence: reports.filter(report => report.suspectClosure).length,
    suppressedReminders: reports.reduce((count, report) => count + report.risks.filter(risk => risk.acknowledged).length, 0),
    remainingResources: reports.reduce((count, {evidence}) => count +
      (Array.isArray(evidence.resources) ? evidence.resources.filter(ref => ref.state !== "absent").length : 0), 0)}};
}

function register(where, state, file) {
  const pkg = packageFrom(where, JSON.parse(fs.readFileSync(path.resolve(file), "utf8")));
  const id = digest([pkg.issue, pkg.task, pkg.candidate]);
  const previous = state.records[id];
  if (previous) {
    if (!isDeepStrictEqual(previous.package, pkg)) throw Error("package identity already tracks different evidence");
    return previous;
  }
  const record = {id, package: pkg, trackedAt: Date.now(), acknowledged: [], disposition: {state: "active"}};
  state.records[id] = record;
  return record;
}

function recordRecovery(where, id, previous, report, ack) {
  return locked(where, state => {
    const record = get(state, id);
    if (!isDeepStrictEqual(record, previous)) throw Error("closeout changed during observation; check again");
    if (ack && !report.risks.some(risk => risk.id === ack)) throw Error("risk no longer observed");
    if (ack && !record.acknowledged.includes(ack)) record.acknowledged.push(ack);
    const issue = report.evidence.issue;
    if (issue.state === "open" && !record.reopenedAt &&
      (issue.reason === "reopened" || record.lastIssue?.state === "closed")) record.reopenedAt = issue.updatedAt;
    if (issue.state !== "unknown") record.lastIssue = issue;
    return {...report, risks: report.risks.map(risk => ({...risk, acknowledged: record.acknowledged.includes(risk.id)}))};
  });
}

function pending(where) {
  const count = Object.values(read(where).records).filter(record =>
    record.disposition.state === "active").length;
  const busy = fs.existsSync(journal(where) + ".lock");
  return count || busy ? {count, busy, command: "keel workflow closeout check"} : null;
}

async function run(args, {observe}) {
  const [action, ...options] = args;
  if (action === undefined || action === "--help" || (options.length === 1 && options[0] === "--help")) {
    process.stdout.write(HELP + "\n");
    return 0;
  }
  const flags = {
    track: {file: {type: "string"}},
    check: {id: {type: "string"}, "dry-run": {type: "boolean"}},
    recover: {id: {type: "string"}, ack: {type: "string"}},
    disposition: {id: {type: "string"}, state: {type: "string"}, reference: {type: "string"}},
    close: {id: {type: "string"}, confirm: {type: "string"}, "dry-run": {type: "boolean"}},
  };
  if (!Object.hasOwn(flags, action)) throw Error(HELP);
  const {values} = parseArgs({args: options, options: {
    repo: {type: "string", default: process.cwd()}, json: {type: "boolean"}, ...flags[action],
  }});
  const where = store.requireLocation(path.resolve(values.repo));
  const busy = fs.existsSync(journal(where) + ".lock");
  let result;
  if (action === "check") {
    const state = read(where);
    const records = values.id === undefined ? Object.values(state.records) : [get(state, values.id)];
    const reports = [];
    for (const record of records) reports.push(await inspect(where, record, observe));
    result = summarize(reports, busy);
  } else if (action === "close" && values.confirm === undefined) {
    result = busy ? {decision: "refused", reason: "closeout journal is busy or interrupted"}
      : await planClose(where, read(where), values.id, observe);
  } else {
    store.requireExclusive(where);
    if (action === "track") {
      if (!values.file) throw Error("--file is required");
      result = await locked(where, state => register(where, state, values.file));
    } else if (action === "recover") {
      const previous = get(read(where), values.id);
      const report = await inspect(where, previous, observe);
      result = summarize([await recordRecovery(where, values.id, previous, report, values.ack)], false);
    } else if (action === "close") {
      if (values["dry-run"]) throw Error("--dry-run cannot accompany --confirm");
      result = await confirmClose(where, values.id, values.confirm, observe);
    } else {
      result = await locked(where, state => {
        const record = get(state, values.id);
        if (!DISPOSITIONS.includes(values.state)) throw Error("invalid disposition");
        record.disposition = {state: values.state, reference: text(values.reference, "decision reference")};
        return record;
      });
    }
  }
  // Keep every gap visible in interactive use as well as in machine output.
  process.stdout.write(JSON.stringify(result, null, values.json ? undefined : 2) + "\n");
  return result.decision === "unverified" ? 1 : 0;
}

module.exports = {run, pending};
