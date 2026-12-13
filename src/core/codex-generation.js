"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const {parseArgs} = require("node:util");
const store = require("./role-state");
const managed = require("./managed-role-owner");
const onboarding = require("./codex-onboarding");
const {migrationPending} = require("./managed-task-result");
const {newThreadTitle} = require("./codex-thread-title");

function ownership(where, record, role, allowFrontend = false) {
  const roles = store.readRoles(where.root);
  const bound = Object.keys(roles).filter(key => store.canonicalRole(where.root, roles[key]) === role);
  if (record.role !== role || record.worktree !== where.worktree || !record.thread ||
      typeof record.socket !== "string" || !path.isAbsolute(record.socket) ||
      bound.length !== 1 || bound[0] !== where.worktree || roles[where.worktree] !== role ||
      store.canonicalRole(where.root, role) !== role || migrationPending(where, role) ||
      store.isShared?.(where)) {
    return "conflict";
  }
  managed.assertNoCompetingRegistration(where, role, "codex");
  if (record.state === "retired") return "retired";
  if (record.generation !== undefined && (!Number.isSafeInteger(record.generation) ||
      record.generation < 0 || record.generation >= Number.MAX_SAFE_INTEGER)) return "conflict";
  if (record.state !== "managed") return "conflict";
  if (!allowFrontend && (record.registration || record.workflowUpgrades || record.nativePolicy)) return "frontend-protected";
  if (record.handover) return "pending";
  const claims = record.deliveries ?? {};
  if (typeof claims !== "object" || Array.isArray(claims) ||
      Object.values(claims).some(c => c?.state !== "delivered" || !c.turn || !c.thread)) return "pending";
  return null;
}

async function inspect(client, record, host, {requireIndexed = false, preserveRegistered = false} = {}) {
  const threadId = record.thread;
  const filter = {includedThreadIds: [threadId], currentAccountOnly: true,
    modelProviders: [], sourceKinds: ["appServer", "cli", "vscode", "exec"], limit: 2};
  const live = await client.call("thread/list", {...filter, archived: false});
  if (!Array.isArray(live.data) || live.data.length > 1 || live.nextCursor) return {state: "unknown"};
  const listed = live.data.length === 1 && live.data[0]?.id === threadId;
  if (!listed) {
    const archived = await client.call("thread/list", {...filter, archived: true});
    if (!Array.isArray(archived.data) || archived.nextCursor) return {state: "unknown"};
    if (archived.data.some(row => row.id === threadId)) return {state: "archived"};
  }
  if (!listed && requireIndexed) return {state: "identity-drift"};
  const reply = await client.call("thread/read", {threadId, includeTurns: false});
  const thread = reply.thread;
  if (thread?.id !== threadId || thread.cwd !== record.worktree) return {state: "identity-drift"};
  if (thread.archived || thread.status?.type === "archived") return {state: "archived"};
  // Blank managed threads can be absent from the conversation index.
  // Only accept a directly verified empty rollout on its original host.
  if (!listed && (!record.generationPolicy || !host.codexHome || !thread.path ||
      !thread.path.startsWith(path.join(host.codexHome, "sessions") + path.sep) ||
      !path.basename(thread.path).endsWith("-" + threadId + ".jsonl"))) return {state: "identity-drift"};
  const state = thread.status?.type;
  if (state !== "idle") return {state: ["active", "notLoaded"].includes(state) ? state : "unknown"};
  if (thread.status.activeFlags?.length) return {state: "active"};
  const queue = await client.call("thread/queue/list", {threadId});
  if (!Array.isArray(queue.data) || queue.nextCursor) return {state: "unknown"};
  if (queue.data.length) return {state: "queued"};
  const goal = await client.call("thread/goal/get", {threadId});
  if (goal.goal !== null) return {state: goal.goal ? "goal" : "unknown"};
  const tools = await client.call("thread/backgroundTerminals/list", {threadId});
  if (!Array.isArray(tools.data) || tools.nextCursor) return {state: "unknown"};
  if (tools.data.length) return {state: "background"};
  const turns = [];
  const seen = new Set();
  let cursor;
  do {
    const page = await client.call("thread/turns/list", {
      threadId, itemsView: "notLoaded", sortDirection: "desc", limit: 50, cursor,
    });
    if (!Array.isArray(page.data) || seen.has(page.nextCursor)) return {state: "unknown"};
    for (const turn of page.data) {
      if (!turn.id || !["completed", "failed", "interrupted"].includes(turn.status)) return {state: "active"};
      turns.push([turn.id, turn.status]);
    }
    cursor = page.nextCursor;
    if (cursor != null && (typeof cursor !== "string" || !cursor)) return {state: "unknown"};
    seen.add(cursor);
  } while (cursor);
  if (!listed && turns.length) return {state: "identity-drift"};
  for (const claim of Object.values(record.deliveries || {})) {
    if (claim.thread === threadId && !turns.some(([id]) => id === claim.turn)) return {state: "pending"};
  }
  // Current thread/read omits effective policy. Never resume during doctor
  // or preview. The apply path must verify it on the already idle source.
  if (!reply.approvalPolicy) return {state, turns, policy: null};
  let policy;
  try {
    policy = verifiedPolicy(reply, record, preserveRegistered);
  } catch {
    return {state: "policy-drift"};
  }
  return {state, policy, turns};
}

function verifiedPolicy(reply, record, preserveRegistered) {
  const policy = onboarding.policyOf(reply);
  const registered = onboarding.policyFor(record);
  // A separately recorded native policy defines the scope of this takeover.
  // The legacy factory may create only its standard workspace-write policy.
  if (preserveRegistered && registered) {
    onboarding.verifyPolicy(reply, registered);
    return policy;
  }
  const expected = record.generationPolicy || registered;
  if (expected) onboarding.verifyPolicy(reply, expected);
  const reviewer = expected?.approvalsReviewer || record.approvalsReviewer || "user";
  if (policy.approvalPolicy !== "on-request" || policy.sandbox.type !== "workspaceWrite" ||
      policy.approvalsReviewer !== reviewer) throw Error("policy drift");
  return policy;
}

async function effectivePolicy(client, record, facts, preserveRegistered = false) {
  if (facts.policy) return facts.policy;
  const reply = await client.call("thread/resume", {threadId: record.thread, excludeTurns: true});
  if (reply.thread?.id !== record.thread || reply.thread.cwd !== record.worktree ||
      reply.thread.status?.type !== "idle") throw Error("idle thread identity changed");
  return verifiedPolicy(reply, record, preserveRegistered);
}

function digest(value) {
  return crypto.createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

function assertUnique(file, thread) {
  const directory = path.dirname(file);
  for (const name of fs.readdirSync(directory).filter(name => name.endsWith(".json"))) {
    const other = path.join(directory, name);
    const entry = JSON.parse(fs.readFileSync(other, "utf8"));
    if (entry.history?.some(previous => previous.thread === thread) ||
        (other !== file && [entry.thread, entry.handover?.thread, entry.generationChange?.successor].includes(thread))) {
      throw Error("conflicting thread registration");
    }
  }
}

function endpoint(socket) {
  const stat = fs.statSync(socket);
  if (!stat.isSocket()) throw Error("invalid managed endpoint");
  return [stat.dev, stat.ino];
}

function parseGeneration(value) {
  if (value === undefined) return undefined;
  if (!/^(0|[1-9]\d*)$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw Error("generation must be a nonnegative safe integer");
  }
  return Number(value);
}

async function run(args, {connect, initializeClient, workflowRegistration}) {
  const action = args[0];
  const doctor = action === "doctor";
  const adopt = action === "adopt";
  const locks = [];
  let client;
  try {
    const {values} = parseArgs({args: args.slice(1), options: {
      repo: {type:"string", default:process.cwd()}, role: {type:"string"}, json: {type:"boolean"},
      ...(!doctor ? {confirm: {type:"string"}} : {}),
      ...(doctor || adopt ? {thread: {type:"string"}, generation: {type:"string"}} : {}),
    }});
    const {role, confirm} = values;
    const expectedGeneration = parseGeneration(values.generation);
    if (adopt && (!values.thread?.trim() || expectedGeneration === undefined)) {
      throw Error("adopt needs --thread and --generation");
    }
    store.checkName(role, "Role");
    if (confirm !== undefined && !/^[a-f0-9]{64}$/.test(confirm)) throw Error("invalid confirmation");
    const where = store.requireLocation(path.resolve(values.repo));
    const file = path.join(where.root, "codex-roles", role + ".json");
    if (confirm) {
      for (const lock of [path.join(path.dirname(file), ".registration.lock"), file + ".lock"]) {
        fs.closeSync(fs.openSync(lock, "wx"));
        locks.push(lock);
      }
    }
    let bytes = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
    const record = store.readJson(file, null);
    const registeredGeneration = record?.generation ?? 0;
    const report = (state, fields = {}) => {
      const result = {role, state, generation: registeredGeneration, ...fields};
      if (doctor) {
        result.thread = record?.thread ?? null;
        if (values.thread !== undefined || expectedGeneration !== undefined) {
          result.matches = {};
          if (values.thread !== undefined) result.matches.thread = values.thread === record?.thread;
          if (expectedGeneration !== undefined) result.matches.generation = Boolean(record && expectedGeneration === registeredGeneration);
        }
      }
      console.log(JSON.stringify(result, null, values.json ? 0 : 2));
      return doctor || ["preview", "retired-now", "reset", "adopted"].includes(state) ? 0 : 1;
    };
    if (!record) return report(bytes === null ? "unregistered" : "conflict");
    if (!fs.lstatSync(file).isFile() || JSON.stringify(record) !== JSON.stringify(JSON.parse(bytes))) return report("conflict");
    const pending = record.generationChange;
    if (pending && (!confirm || pending.confirm !== confirm || action !== "reset" || !pending.successor)) {
      return report("transition-pending", {recoverable: Boolean(pending.successor)});
    }
    let problem;
    try {
      problem = ownership(where, record, role, doctor || adopt);
      if (!problem) assertUnique(file, record.thread);
    } catch { return report("conflict"); }
    if (problem) return report(problem);
    if (adopt && expectedGeneration !== registeredGeneration) return report("generation-mismatch");
    if (adopt && values.thread === record.thread) return report("already-active");
    if (!confirm && fs.existsSync(file + ".lock")) return report("busy");
    let socketId, host;
    try {
      socketId = endpoint(record.socket);
      client = await connect(record.socket);
      host = await initializeClient(client, true);
    } catch { return report("unreachable"); }
    let facts;
    const checks = {preserveRegistered: adopt || doctor};
    try { facts = await inspect(client, record, host, checks); } catch { return report("unknown"); }
    if (facts.state !== "idle") return report(facts.state);
    if (doctor) return report("idle", {policy: facts.policy ? "verified" : "unverified"});
    const {generationChange, ...source} = record;
    const plan = {action, role, thread: record.thread, worktree: where.worktree, socket: record.socket,
      host: host.userAgent, socketId, generation: registeredGeneration};
    const candidate = adopt ? {...source, thread: values.thread, deliveries: {}} : null;
    let targetFacts = null;
    if (adopt) {
      assertUnique(file, candidate.thread);
      targetFacts = await inspect(client, candidate, host, {...checks, requireIndexed: true});
      if (targetFacts.state !== "idle") return report("successor-unverified", {successorState: targetFacts.state});
      if (facts.policy && targetFacts.policy && digest(facts.policy) !== digest(targetFacts.policy)) {
        return report("policy-drift");
      }
      plan.successor = candidate.thread;
    }
    const token = digest([plan, facts, source, ...(adopt ? [targetFacts] : [])]);
    if (!confirm) return report("preview", {...plan, confirm: token,
      policyCheck: facts.policy ? "verified" : "confirm to inspect loaded policy with excludeTurns"});
    if (confirm !== token) throw Error("stale confirmation; inspect the role again");
    const policy = await effectivePolicy(client, record, facts, adopt);
    if (pending && digest(policy) !== pending.policyDigest) throw Error("source policy changed");
    const persist = update => {
      if (fs.readFileSync(file, "utf8") !== bytes || ownership(where, record, role, adopt) ||
          digest(endpoint(record.socket)) !== digest(socketId)) throw Error("registration changed");
      const text = JSON.stringify(update, null, 2) + "\n";
      store.writeAtomic(where.root, file, text);
      bytes = text;
    };
    const generation = plan.generation + 1;
    if (adopt) {
      const targetPolicy = await effectivePolicy(client, candidate, targetFacts, true);
      if (digest(targetPolicy) !== digest(policy)) throw Error("successor policy differs");
      if (digest(await inspect(client, record, host, checks)) !== digest(facts) ||
          digest(await inspect(client, candidate, host, {...checks, requireIndexed: true})) !== digest(targetFacts)) {
        throw Error("source or successor changed before adoption");
      }
      assertUnique(file, candidate.thread);
      const history = [...(record.history || []), {
        thread: record.thread, generation: plan.generation, records: Object.keys(record.deliveries || {}),
        registration: record.registration, workflowRegistration: workflowRegistration(where, role, record),
        replacedAt: new Date().toISOString(),
      }];
      const next = {...source, thread: candidate.thread, history, generation,
        generationPolicy: policy, nativePolicy: policy, adoption: {confirm: token, thread: candidate.thread}};
      delete next.note;
      delete next.registration;
      persist(next);
      return report("adopted", {generation, thread: candidate.thread});
    }
    if (action === "retire") {
      if (digest(await inspect(client, record, host)) !== digest(facts)) throw Error("source changed before retirement");
      persist({...source, state:"retired", generation, retiredAt:new Date().toISOString()});
      return report("retired-now", {generation});
    }
    let successor = pending?.successor;
    if (!pending) {
      persist({...source, generationChange: {confirm}});
      const started = await client.call("thread/start", {cwd: where.worktree, serviceName:"keel",
        sandbox:"workspace-write", approvalPolicy:"on-request", approvalsReviewer:policy.approvalsReviewer});
      successor = started.thread?.id;
      if (!successor || successor === record.thread || started.thread.cwd !== where.worktree) {
        throw Error("invalid successor identity; pending intent retained");
      }
      assertUnique(file, successor);
      onboarding.verifyPolicy(started, policy);
      persist({...source, generationChange: {confirm, successor, policyDigest: digest(policy)}});
      await client.call("thread/name/set", {
        threadId: successor, name: newThreadTitle(role, started.thread, generation),
      });
    }
    assertUnique(file, successor);
    if (successor === record.thread) throw Error("successor must be a new thread");
    const replacement = {...source, thread:successor, generationPolicy:policy, deliveries:{}};
    if (pending) {
      const probe = await client.call("thread/read", {threadId:successor, includeTurns:false});
      if (probe.thread?.id !== successor || probe.thread.cwd !== where.worktree ||
          !["idle", "notLoaded"].includes(probe.thread.status?.type)) throw Error("unverified successor");
      const resumed = await client.call("thread/resume", {threadId:successor, excludeTurns:true});
      if (resumed.thread?.id !== successor || resumed.thread.cwd !== where.worktree) throw Error("successor identity changed");
      onboarding.verifyPolicy(resumed, policy);
    }
    await client.call("thread/settings/update", {threadId:successor, approvalPolicy:"on-request",
      approvalsReviewer:policy.approvalsReviewer});
    const fresh = await inspect(client, replacement, host);
    if (fresh.state !== "idle" || fresh.turns.length || digest(await effectivePolicy(client, replacement, fresh)) !== digest(policy)) {
      throw Error("successor must be empty and match the verified policy");
    }
    if (digest(await inspect(client, record, host)) !== digest(facts)) throw Error("source changed before activation");
    const history = [...(record.history || []), {thread:record.thread, generation:plan.generation,
      records:Object.keys(record.deliveries || {}), replacedAt:new Date().toISOString()}];
    const next = {...source, thread:successor, history, generation, generationPolicy:policy};
    delete next.note;
    persist(next);
    return report("reset", {generation, thread:successor});
  } catch (error) {
    console.error("keel codex: " + error.message);
    return 1;
  } finally {
    client?.close();
    for (const lock of locks.reverse()) fs.unlinkSync(lock);
  }
}

module.exports = {run, parseGeneration};
