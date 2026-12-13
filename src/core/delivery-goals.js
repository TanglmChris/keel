"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {parseArgs} = require("node:util");
const store = require("./role-state");

const USAGE = [
  "keel workflow goal start --id <id> --title <text> --owner <name> --acceptor <name> --criteria <text> [--deadline <ISO timestamp>] [--estimate-minutes <minutes>]",
  "keel workflow goal attempt --id <id> --record <attempt-id> [--role <role>]",
  "keel workflow goal observe --id <id> --record <attempt-id> [--phase <manual phase> --evidence <reference>]",
  "keel workflow goal evidence --id <id> --evidence <reference>",
  "keel workflow goal accept --id <id> --actor <acceptor> --evidence <reference>",
  "keel workflow goal extend --id <id> --deadline <ISO timestamp> --reason <text>",
  "keel workflow goal show --id <id> | list | alerts [--id <id>] [--refresh]",
  "keel workflow goal ack --id <id> --alert <alert-id>",
  "All commands support --repo <path> and --json. Unsupported background delivery falls back to checking alerts on demand.",
].join("\n");

const FLAGS = {
  start: ["id", "title", "owner", "acceptor", "criteria", "deadline", "estimate-minutes"],
  attempt: ["id", "record", "role"],
  observe: ["id", "record", "phase", "evidence"],
  evidence: ["id", "evidence"],
  accept: ["id", "actor", "evidence"],
  extend: ["id", "deadline", "reason"],
  show: ["id"],
  list: [],
  alerts: ["id"],
  ack: ["id", "alert"],
};
const MANUAL_PHASES = new Set(["delivered", "running", "completed", "received", "failed", "blocked", "interrupted"]);

const directory = where => path.join(where.root, "delivery-goals");

function readGoal(file) {
  let bytes;
  try { bytes = fs.readFileSync(file, "utf8"); }
  catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  const data = JSON.parse(bytes);
  if (data?.schema !== 1 || typeof data.id !== "string" || !Array.isArray(data.attempts) ||
      !Array.isArray(data.deadlines) || !Array.isArray(data.evidence) || !Array.isArray(data.acknowledged)) {
    throw Error(`unrecognized state in ${path.basename(file)}`);
  }
  return data;
}

function readAll(where) {
  let files;
  try { files = fs.readdirSync(directory(where), {withFileTypes: true}); }
  catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  return files.filter(entry => entry.isFile() && entry.name.endsWith(".json"))
    .sort((a, b) => a.name.localeCompare(b.name)).map(entry => readGoal(path.join(directory(where), entry.name)))
    .filter(Boolean);
}

function required(value, field) {
  if (!value?.trim()) throw Error(`--${field} is required`);
  return value.trim();
}

function key(value, field) {
  value = required(value, field);
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,95}$/.test(value)) throw Error(`invalid --${field}`);
  return value;
}

function deadline(value) {
  const date = Date.parse(required(value, "deadline"));
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) ||
      !Number.isFinite(date)) throw Error("use an ISO deadline with timezone");
  return date;
}

function settings(where) {
  const file = path.join(where.worktree, "keel", "delivery-goals.json");
  let config;
  try { config = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (error) {
    if (error.code === "ENOENT") return {receiptThreshold: 0.5};
    throw error;
  }
  const fraction = config?.receiptThreshold ?? 0.5;
  if (typeof fraction !== "number" || !(fraction > 0 && fraction < 1)) {
    throw Error("keel/delivery-goals.json receiptThreshold must be between 0 and 1");
  }
  return {receiptThreshold: fraction};
}

function initialize(where, id, options, now) {
  const estimate = options["estimate-minutes"] === undefined ? null : Number(options["estimate-minutes"]);
  if (estimate !== null && (!Number.isFinite(estimate) || estimate <= 0)) throw Error("estimate must be positive minutes");
  const due = options.deadline === undefined ? null : deadline(options.deadline);
  if (due !== null && due <= now) throw Error("the initial deadline must follow the goal start");
  return {schema: 1, id, title: required(options.title, "title"), owner: required(options.owner, "owner"),
    acceptor: required(options.acceptor, "acceptor"), criteria: required(options.criteria, "criteria"),
    startedAt: now, updatedAt: now, estimateMinutes: estimate, ...settings(where),
    deadlines: due === null ? [] : [{due, at: now}], attempts: [], evidence: [], acceptance: null, acknowledged: []};
}

function phases(observation) {
  const found = [];
  if (observation.delivery.state === "acknowledged") found.push("delivered");
  const execution = observation.execution.state;
  if (MANUAL_PHASES.has(execution)) found.push(execution);
  if (observation.result.state === "available") found.push("received");
  return found;
}

function getAttempt(goal, record) {
  const item = goal.attempts.find(attempt => attempt.record === record);
  if (!item) throw Error("attempt is not registered under this goal");
  return item;
}

async function observeManaged(where, attempt, observe) {
  const source = store.requireLocation(attempt.worktree);
  if (source.common !== where.common) throw Error("recorded attempt worktree changed repository");
  const native = await observe(source, attempt.role, attempt.record, false, attempt.host);
  return {phases: phases(native), evidence: {host: attempt.host, record: attempt.record,
    delivery: native.delivery.state, execution: native.execution.state, result: native.result.state,
    reason: native.execution.reason ?? native.result.reason ?? null}};
}

function alerts(goal, now) {
  if (goal.acceptance) return [];
  const report = (kind, version, reason, next, at) => ({
    id: `${goal.id}:${kind}:${version}`, kind, goal: goal.id, owner: goal.owner,
    elapsedMs: Math.max(0, now - goal.startedAt), deadlineAt: goal.deadlines.at(-1)?.due ?? null,
    estimateMinutes: goal.estimateMinutes, reason, next, at,
  });
  const candidates = [];
  const evidence = goal.attempts.flatMap(attempt => attempt.events.map(event => ({...event, record: attempt.record})));
  const failed = evidence.filter(event => ["failed", "blocked", "interrupted"].includes(event.phase))
    .sort((a, b) => a.at - b.at)[0];
  if (failed) candidates.push(report("first-failure", "initial", failed.phase + ": " + failed.record,
    "Check the original attempt and external effects before retrying.", failed.at));

  const due = goal.deadlines.at(-1)?.due;
  if (due !== undefined) {
    const revision = goal.deadlines.length;
    const threshold = goal.startedAt + (due - goal.startedAt) * goal.receiptThreshold;
    if (now >= threshold && !evidence.some(event => event.phase === "received")) {
      candidates.push(report("missing-receipt", revision, "No valid receipt has been recorded.",
        "Check the result and narrow the scope or revise the deadline with the owner.", threshold));
    }
    if (now >= due) {
      candidates.push(report("overdue", revision, "The deadline elapsed without acceptance.",
        "Review evidence with the acceptor and record the next decision.", due));
    }
  }
  return candidates.filter(item => !goal.acknowledged.some(entry => entry.id === item.id));
}

function summary(goal, now) {
  const end = goal.acceptance?.at ?? now;
  const intervals = goal.attempts.slice(1).map((attempt, index) => {
    const previous = goal.attempts[index];
    const terminal = previous.events.find(event => ["completed", "failed", "blocked", "interrupted"].includes(event.phase));
    return {from: previous.record, to: attempt.record, unattributedMs: terminal && terminal.at <= attempt.at
      ? attempt.at - terminal.at : null};
  });
  return {...goal, elapsedMs: Math.max(0, end - goal.startedAt),
    retries: Math.max(0, goal.attempts.length - 1),
    firstPassAccepted: goal.acceptance && goal.attempts.length > 0 ? goal.attempts.length === 1 : null,
    intervals, alerts: alerts(goal, now)};
}

function update(where, file, changes) {
  const lock = file + ".lock";
  fs.mkdirSync(path.dirname(file), {recursive: true});
  try { fs.closeSync(fs.openSync(lock, "wx", 0o600)); }
  catch (error) {
    if (error.code === "EEXIST") throw Error("goal is being changed or has an interruption lock");
    throw error;
  }
  try {
    const current = readGoal(file);
    const next = changes(current);
    if (next !== current) store.writeJsonAtomic(where, file, next);
    return next;
  } finally { fs.unlinkSync(lock); }
}

function pick(goal, options, now, observed) {
  if (!goal) throw Error("unknown goal");
  const {action} = options;
  const at = Math.max(now, goal.updatedAt ?? goal.startedAt ?? now);
  if (action === "ack") {
    const alert = required(options.alert, "alert");
    if (goal.acknowledged.some(entry => entry.id === alert)) return goal;
    if (!alerts(goal, at).some(entry => entry.id === alert)) throw Error("alert is no longer due");
    return {...goal, updatedAt: at, acknowledged: [...goal.acknowledged, {id: alert, at}]};
  }
  if (action === "accept") {
    const actor = required(options.actor, "actor");
    const evidence = required(options.evidence, "evidence");
    if (goal.acceptance?.actor === actor && goal.acceptance.evidence === evidence) return goal;
    if (actor !== goal.acceptor || !goal.evidence.some(entry => entry.reference === evidence)) {
      throw Error("acceptance needs the named acceptor and registered project evidence");
    }
    if (goal.acceptance) throw Error("goal already accepted");
    return {...goal, updatedAt: at, acceptance: {actor, evidence, at}};
  }
  if (goal.acceptance) throw Error("goal already accepted");
  if (action === "extend") {
    const due = deadline(options.deadline);
    const reason = required(options.reason, "reason");
    const previous = goal.deadlines.at(-1);
    if (previous?.due === due) return goal;
    if (due <= at) throw Error("the revised deadline must be in the future");
    return {...goal, updatedAt: at, deadlines: [...goal.deadlines, {due, reason, at}]};
  }
  if (action === "evidence") {
    const reference = required(options.evidence, "evidence");
    if (goal.evidence.some(entry => entry.reference === reference)) return goal;
    return {...goal, updatedAt: at, evidence: [...goal.evidence, {reference, at}]};
  }
  if (action === "attempt") {
    if (options.role) store.checkName(options.role, "Role");
    const item = {record: options.record, role: options.role ?? null, worktree: options.worktree,
      host: options.host, at, events: []};
    const previous = goal.attempts.find(entry => entry.record === item.record);
    if (previous) {
      if (previous.role !== item.role || previous.worktree !== item.worktree || previous.host !== item.host) {
        throw Error("attempt identity conflicts with its original registration");
      }
      return goal;
    }
    return {...goal, updatedAt: at, attempts: [...goal.attempts, item]};
  }
  const attempt = getAttempt(goal, options.record);
  const seen = new Set(attempt.events.map(event => event.phase));
  const additions = observed.phases.filter(phase => !seen.has(phase))
    .map(phase => ({phase, at, evidence: observed.evidence}));
  if (!additions.length) return goal;
  return {...goal, updatedAt: at, attempts: goal.attempts.map(item =>
    item === attempt ? {...attempt, events: [...attempt.events, ...additions]} : item)};
}

async function refreshManagedGoals(where, goals, observe) {
  store.requireExclusive(where);
  const observationFailures = [];
  for (const goal of goals) {
    if (goal.acceptance) continue;
    const file = path.join(directory(where), goal.id + ".json");
    for (const attempt of goal.attempts) {
      if (!attempt.role || attempt.events.some(event => event.phase === "received")) continue;
      try {
        const observed = await observeManaged(where, attempt, observe);
        if (!observed.phases.length) continue;
        update(where, file, current => current?.acceptance ? current
          : pick(current, {action: "observe", record: attempt.record}, Date.now(), observed));
      } catch (error) {
        observationFailures.push({goal: goal.id, record: attempt.record, reason: error.message});
      }
    }
  }
  return observationFailures;
}

async function run(args, {observe, route}) {
  try {
    const [action, ...rest] = args;
    if (action === "--help" || action === undefined) {
      console.log(USAGE);
      return 0;
    }
    if (!Object.hasOwn(FLAGS, action)) throw Error(USAGE);
    const {values} = parseArgs({args: rest, options: {
      repo: {type: "string", default: process.cwd()}, json: {type: "boolean"},
      ...Object.fromEntries(FLAGS[action].map(key => [key, {type: "string"}])),
      ...(action === "alerts" ? {refresh: {type: "boolean"}} : {}),
    }});
    const where = store.requireLocation(path.resolve(values.repo));
    const now = Date.now();
    const id = values.id !== undefined || !["list", "alerts"].includes(action) ? key(values.id, "id") : null;
    const file = id === null ? null : path.join(directory(where), id + ".json");
    const read = () => {
      const goal = readGoal(file);
      if (!goal || goal.id !== id) throw Error("unknown goal");
      return goal;
    };
    let result;
    if (action === "list") result = readAll(where).map(goal => summary(goal, now));
    else if (action === "show") result = summary(read(), now);
    else if (action === "alerts") {
      const currentGoals = () => file ? [read()] : readAll(where);
      const observationFailures = values.refresh ? await refreshManagedGoals(where, currentGoals(), observe) : [];
      const checkedAt = Date.now();
      result = {delivery: "host-poll-or-next-check", alerts: currentGoals().flatMap(goal => alerts(goal, checkedAt)),
        ...(observationFailures.length ? {observationFailures} : {})};
    } else {
      store.requireExclusive(where);
      if (action === "start") {
        const started = initialize(where, id, values, now);
        result = update(where, file, current => {
          if (current) throw Error("goal ID already exists");
          return started;
        });
      } else {
        const record = ["observe", "attempt"].includes(action) ? key(values.record, "record") : null;
        let observed;
        let host = null;
        if (action === "attempt" && values.role) {
          store.checkName(values.role, "Role");
          const selected = route(where, values.role);
          if (!selected.host) throw Error(selected.reason);
          host = selected.host;
        }
        if (action === "observe") {
          const attempt = getAttempt(read(), record);
          if (attempt.role) {
            if (values.phase || values.evidence) throw Error("managed attempts derive phases from the original workflow result");
            observed = await observeManaged(where, attempt, observe);
          } else {
            if (!MANUAL_PHASES.has(values.phase)) throw Error("invalid manual phase");
            observed = {phases: [values.phase], evidence: required(values.evidence, "evidence")};
          }
        }
        result = update(where, file, goal => pick(goal, {...values, action, record, worktree: where.worktree, host}, Date.now(), observed));
      }
      result = summary(result, Date.now());
    }
    console.log(JSON.stringify(result, null, values.json ? 0 : 2));
    return 0;
  } catch (error) {
    console.error("keel workflow goal: " + error.message);
    return 1;
  }
}

function dueCount(where) {
  return readAll(where).reduce((count, goal) => count + alerts(goal, Date.now()).length, 0);
}

async function closeoutEvidence(where, id, record, observe) {
  const goal = readGoal(path.join(directory(where), key(id, "id") + ".json"));
  if (!goal) return {receipt: "unknown", acceptance: null};
  const attempt = getAttempt(goal, record);
  const native = attempt.role ? await observeManaged(where, attempt, observe) : null;
  const manual = !native && attempt.events.find(event => event.phase === "received");
  return {
    receipt: native ? native.evidence.result : manual ? "available" : "unknown",
    observation: native?.evidence ?? (manual ? {reference: manual.evidence} : null),
    acceptance: goal.acceptance,
  };
}

module.exports = {run, dueCount, closeoutEvidence};
