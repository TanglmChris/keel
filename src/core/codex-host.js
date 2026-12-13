'use strict';
const http = require('node:http');
const crypto = require('node:crypto');
const path = require('node:path');
const os = require('node:os');
const MAX_MESSAGE = 16 * 1024 * 1024;
const WORKFLOW_CONTRACT = "keel-codex-workflow/v1";
const WORKFLOW_HOST_VERSION = "0.173.0";
const WORKFLOW_CORRELATION_VERSIONS = new Set(["0.175.0", "0.177.1"]);
const WORKFLOW_RECENT_TURNS = 12;
const SHA256 = /^[a-f0-9]{64}$/;
const STOP_UNKNOWN = Object.freeze({state: "unknown", reason: "deployment-proof-required"});

function codexHostVersion(host) {
  // The native server reflects our initialize client name in its user agent.
  return /^keel\/([^\s]+)(?:\s|$)/.exec(host.userAgent)?.[1] ?? null;
}

// The managed daemon speaks WebSocket over a Unix socket, not JSON lines.
function connect(socketPath, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const key = crypto.randomBytes(16).toString('base64');
    const pending = new Map();
    let socket, opened = false, closed = false, sequence = 0;
    let buffer = Buffer.alloc(0), fragments = [], fragmentSize = 0;
    const request = http.request({socketPath, path: '/', headers: {
      Host: 'localhost', Upgrade: 'websocket', Connection: 'Upgrade',
      'Sec-WebSocket-Key': key, 'Sec-WebSocket-Version': '13',
    }});
    const deadline = setTimeout(() => fail(Error('Codex host connection timeout')), timeout);
    function fail(error) {
      if (closed) return;
      closed = true;
      clearTimeout(deadline);
      for (const entry of pending.values()) {
        clearTimeout(entry.timer);
        entry.reject(error);
      }
      pending.clear();
      if (!opened) reject(error);
      request.destroy();
      if (socket) socket.destroy();
    }
    function send(opcode, body) {
      if (closed) throw Error('Codex host disconnected');
      if (body.length > MAX_MESSAGE) throw Error('Codex request too large');
      const mask = crypto.randomBytes(4);
      const header = Buffer.alloc(body.length < 126 ? 2 : body.length <= 65535 ? 4 : 10);
      header[0] = 128 | opcode;
      if (header.length === 2) header[1] = 128 | body.length;
      else if (header.length === 4) {header[1] = 254; header.writeUInt16BE(body.length, 2);}
      else {header[1] = 255; header.writeBigUInt64BE(BigInt(body.length), 2);}
      const payload = Buffer.from(body);
      for (let i = 0; i < payload.length; i++) payload[i] ^= mask[i % 4];
      socket.write(Buffer.concat([header, mask, payload]));
    }
    function message(body) {
      const value = JSON.parse(body.toString('utf8'));
      if (typeof value.method === 'string') return;
      const entry = pending.get(value.id);
      if (!entry) return; // Notifications are not acknowledgements of pending RPCs.
      pending.delete(value.id);
      clearTimeout(entry.timer);
      if (value.error) entry.reject(Error(value.error.message));
      else entry.resolve(value.result);
    }
    function receive(chunk) {
      buffer = Buffer.concat([buffer, chunk]);
      try {
        while (buffer.length >= 2) {
          const fin = Boolean(buffer[0] & 128), opcode = buffer[0] & 15;
          if ((buffer[0] & 112) || (buffer[1] & 128)) throw Error('Invalid Codex WebSocket frame');
          let length = buffer[1] & 127, offset = 2;
          if (length === 126) {
            if (buffer.length < 4) return;
            length = buffer.readUInt16BE(2); offset = 4;
          } else if (length === 127) {
            if (buffer.length < 10) return;
            const large = buffer.readBigUInt64BE(2);
            if (large > BigInt(MAX_MESSAGE)) throw Error('Codex response too large');
            length = Number(large); offset = 10;
          }
          if (length > MAX_MESSAGE || fragmentSize + length > MAX_MESSAGE) throw Error('Codex response too large');
          if (opcode >= 8 && (!fin || length > 125)) throw Error('Invalid Codex control frame');
          if (buffer.length < offset + length) return;
          const body = buffer.subarray(offset, offset + length);
          buffer = buffer.subarray(offset + length);
          if (opcode === 8) throw Error('Codex host closed connection');
          if (opcode === 9) {send(10, body); continue;}
          if (opcode === 10) continue;
          if (opcode === 1 && !fragments.length) {
            if (fin) message(body);
            else {fragments = [body]; fragmentSize = length;}
          } else if (opcode === 0 && fragments.length) {
            fragments.push(body); fragmentSize += length;
            if (fin) {message(Buffer.concat(fragments)); fragments = []; fragmentSize = 0;}
          } else throw Error('Unsupported Codex WebSocket frame');
        }
      } catch (error) {fail(error);}
    }
    request.on('error', fail);
    request.on('response', response => {response.resume(); fail(Error(`WebSocket upgrade refused: ${response.statusCode}`));});
    request.on('upgrade', (response, peer, head) => {
      socket = peer;
      const expected = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
      if (response.headers['sec-websocket-accept'] !== expected) return fail(Error('Invalid WebSocket handshake'));
      clearTimeout(deadline);
      socket.on('data', receive);
      socket.on('error', fail);
      socket.on('close', () => fail(Error('Codex host disconnected')));
      opened = true;
      resolve({
        call(method, params, callTimeout = timeout) {
          return new Promise((resolveCall, rejectCall) => {
            if (closed) return rejectCall(Error('Codex host disconnected'));
            const id = ++sequence;
            const timer = setTimeout(() => fail(Error(`Codex ${method} timeout`)), callTimeout);
            pending.set(id, {resolve: resolveCall, reject: rejectCall, timer});
            try {send(1, Buffer.from(JSON.stringify({id, method, params})));}
            catch (error) {fail(error);}
          });
        },
        notify(method, params = {}) {send(1, Buffer.from(JSON.stringify({method, params})));},
        close() {fail(Error('Codex host disconnected'));},
      });
      if (head.length) receive(head);
    });
    request.end();
  });
}

function deliveryKey(record) {
  return crypto.createHash("sha256").update(record).digest("hex");
}

function workflowPrompt(record, text) {
  return text + "\nTo report a workflow result, use this JSON object as your entire final answer, replacing the placeholder with your report: " +
    JSON.stringify({attemptId: record, result: "<report>"});
}

function deliveryText(role, prompt) {
  return (role.note ? `Handover note (context only):\n${role.note}\n\n` : "") + prompt;
}

function deliveryReceipt(role, record) {
  const {deliveries = {}} = role;
  if (!deliveries || typeof deliveries !== "object" || Array.isArray(deliveries)) {
    throw Error("managed delivery claim map invalid; outcome unknown");
  }
  const key = deliveryKey(record);
  const present = Object.hasOwn(deliveries, key);
  const claim = deliveries[key];
  if (claim && claim.record !== record) throw Error("managed delivery claim identity mismatch");
  const turn = claim?.state === "delivered" && typeof claim.turn === "string" && claim.turn ? claim.turn : null;
  const thread = typeof claim?.thread === "string" && claim.thread ? claim.thread : null;
  const state = turn ? "delivered" : present ? "unknown" : "unrecorded";
  const receipt = {role: role.role, record, state, thread, turn};
  if (claim?.workflow) {
    receipt.workflow = claim.workflow;
    receipt.stopObservation = STOP_UNKNOWN;
  }
  return receipt;
}

async function initializeClient(client, experimental) {
  const host = await client.call("initialize", {
    clientInfo: {name: "keel", version: "1"},
    ...(experimental ? {capabilities: {experimentalApi: true}} : {}),
  });
  if (typeof host?.userAgent !== "string" || !host.userAgent) throw Error("Codex host returned no initialization identity");
  client.notify("initialized");
  return host;
}

// Only act on the invoking thread's host. The native reload affects every
// loaded thread, so a missing/ambiguous inventory must never trigger it.
async function refreshHooks(home, threadId) {
  if (!threadId) throw Error('Run keel codex refresh-hooks inside the target Codex thread');
  const client = await connect(path.join(home, 'app-server-control/app-server-control.sock'));
  try {
    await initializeClient(client, true);
    async function inventory(params) {
      const {data} = await client.call('hooks/list', params);
      if (data.length !== 1 || data[0].errors.length || !path.isAbsolute(data[0].cwd)) {
        throw Error('Cannot determine a single hook inventory');
      }
      const {cwd, hooks} = data[0];
      const entries = hooks.filter(h => ['keel@keel-marketplace', 'keel-hooks@keel-marketplace'].includes(h.pluginId));
      // 0.177.3 lists definition/content hashes by cwd but only the
      // definition on a loaded thread. Check trust separately in both views.
      const signature = entries.map(h => JSON.stringify([h.pluginId, h.eventName, h.key,
        h.currentHash.split('/')[0], h.enabled])).sort().join('\n');
      return {cwd, entries, signature};
    }
    const live = await inventory({threadId});
    const target = await inventory({cwds:[live.cwd]});
    const complete = target.cwd === live.cwd && target.entries.length === 2 &&
      ['sessionStart', 'preToolUse'].every(event => target.entries.some(h =>
        h.eventName === event && h.pluginId === 'keel-hooks@keel-marketplace' && h.enabled && h.currentHash));
    if (!complete) throw Error('Check the independent keel-hooks installation and /hooks');
    const changed = live.signature !== target.signature;
    let after = live;
    if (changed) {
      await client.call('config/batchWrite', {edits:[], reloadUserConfig:true});
      after = await inventory({threadId});
      if (after.cwd !== target.cwd || after.signature !== target.signature) {
        throw Error('Reload did not reconcile this thread. Inspect /hooks before continuing');
      }
    }
    return {changed, trusted:[...target.entries, ...after.entries].every(h => h.trustStatus === 'trusted')};
  } finally { client.close(); }
}

async function findObservedTurn(client, receipt, timeout, itemsView = "notLoaded") {
  const deadline = performance.now() + timeout;
  const seen = new Set();
  let cursor;
  for (;;) {
    const remaining = Math.ceil(deadline - performance.now());
    if (remaining <= 0) return null;
    const page = await client.call("thread/turns/list", {
      threadId: receipt.thread, itemsView, limit: 50, ...(cursor ? {cursor} : {}),
    }, remaining);
    if (!Array.isArray(page?.data)) return null;
    const found = page.data.find(turn => turn?.id === receipt.turn);
    if (found) return found;
    cursor = page.nextCursor;
    if (typeof cursor !== "string" || !cursor || seen.has(cursor)) return null;
    seen.add(cursor);
  }
}

function workflowRegistration(where, roleName, role) {
  const store = require("./role-state");
  const {assertNoCompetingRegistration} = require("./managed-role-owner");
  const {migrationPending} = require("./managed-task-result");
  assertNoCompetingRegistration(where, roleName, "codex");
  const bindings = Object.entries(store.readRoles(where.root)).filter(([, name]) => name === roleName);
  if (role.role !== roleName || role.worktree !== where.worktree || !role.thread ||
      (role.endpointMigrations !== undefined && !Array.isArray(role.endpointMigrations)) ||
      role.handover || migrationPending(where, roleName) ||
      bindings.length !== 1 || bindings[0][0] !== where.worktree ||
      store.canonicalRole(where.root, roleName) !== roleName) return null;
  if (role.workflowUpgrades !== undefined) {
    return require("./codex-onboarding").upgradeId(where, role, WORKFLOW_HOST_VERSION);
  }
  if (role.adoption) return null;
  if (!role.nativePolicy || !SHA256.test(role.registration?.plan ?? "") ||
      role.endpointMigrations?.length) return null;
  return role.registration.plan;
}

async function workflowCapabilities(where, role, recorded, timeout) {
  let client;
  const capabilities = {
    contract: WORKFLOW_CONTRACT, supportedHostVersion: WORKFLOW_HOST_VERSION,
    role, worktree: where.worktree, thread: recorded.thread, socket: recorded.socket,
    registration: null, hostVersion: null, stopObservation: STOP_UNKNOWN,
    state: "unknown",
  };
  try {
    capabilities.registration = workflowRegistration(where, role, recorded);
    if (!capabilities.registration) return {...capabilities, state: "unsupported", reason: "registration-unverified"};
    client = await connect(recorded.socket, timeout);
    capabilities.hostVersion = codexHostVersion(await initializeClient(client, true));
    if (capabilities.hostVersion !== WORKFLOW_HOST_VERSION) {
      return {...capabilities, state: "unsupported", reason: "unsupported-host-version"};
    }
    const {thread} = await client.call("thread/read", {threadId: recorded.thread, includeTurns: false});
    if (thread?.id !== recorded.thread || thread.cwd !== where.worktree ||
        !["idle", "active", "notLoaded"].includes(thread.status?.type)) {
      return {...capabilities, reason: "ownership-unverified"};
    }
    return {...capabilities, state: "supported", capabilities: {
      receipt: "local-registration", replay: "matching-request-and-text",
      result: "original-turn", view: "read-only-original-turn",
      stopWrite: "deployment-proof-required", frontendInput: "deployment-controlled",
      crossHost: false,
    }};
  } catch {
    return {...capabilities, reason: "observation-unavailable"};
  } finally {
    client?.close();
  }
}

function nativeTurnState(turn) {
  if (turn?.status === "failed" && turn.error?.codexErrorInfo === "usageLimitExceeded") {
    return "resource-exhausted";
  }
  return ["inProgress", "completed", "failed", "interrupted"].includes(turn?.status)
    ? turn.status : "unknown";
}

async function readBackgroundTerminals(client, params) {
  try {
    const terminals = await client.call("thread/backgroundTerminals/list", params);
    if (!Array.isArray(terminals?.data)) return "unknown";
    if (terminals.data.length) return "present";
    if (terminals.nextCursor == null) return "none-observed";
  } catch {
    // An unavailable inventory does not invalidate a separate turn or result read.
  }
  return "unknown";
}

async function observeDelivery(receipt, role, timeout) {
  const observation = {state: "unknown", backgroundTerminals: "unknown"};
  if (receipt.state !== "delivered" || !receipt.thread || !receipt.turn) return observation;
  let client;
  try {
    client = await connect(role.socket, timeout);
    const host = await initializeClient(client, true);
    if (receipt.workflow && codexHostVersion(host) !== WORKFLOW_HOST_VERSION) return observation;
    const { thread } = await client.call("thread/read", {threadId: receipt.thread, includeTurns: false});
    if (thread?.id !== receipt.thread || thread.cwd !== role.worktree) return observation;
    const turn = await findObservedTurn(client, receipt, timeout).catch(() => null);
    observation.state = nativeTurnState(turn);
    observation.backgroundTerminals = await readBackgroundTerminals(client, {threadId: receipt.thread});
  } catch {
    // A host failure leaves the failed reads unknown while preserving any observations already made.
  } finally {
    client?.close();
  }
  return observation;
}

function readWorkflowClaim(where, roleName, record) {
  const fs = require("node:fs");
  const store = require("./role-state");
  const {assertNoCompetingRegistration} = require("./managed-role-owner");
  const {migrationPending} = require("./managed-task-result");
  const file = path.join(where.root, "codex-roles", roleName + ".json");
  const snapshot = fs.readFileSync(file, "utf8");
  const role = JSON.parse(snapshot);
  if (role?.role !== roleName || !["managed", "retired"].includes(role.state)) throw Error("managed role mismatch");
  const receipt = deliveryReceipt(role, record);
  const claim = role.deliveries?.[deliveryKey(record)];
  const source = claim?.workflowResultSource;
  const qualified = Object.hasOwn(claim ?? {}, "workflow");
  const submission = source?.submission;
  const pending = !qualified && claim?.state === "pending" && !claim.turn &&
    typeof submission?.clientMessageId === "string" && submission.clientMessageId &&
    typeof submission.inputDigest === "string" && SHA256.test(submission.inputDigest)
    ? submission : null;

  function ownsAttempt() {
    try {
      assertNoCompetingRegistration(where, roleName, "codex");
      const bound = Object.entries(store.readRoles(where.root)).filter(([, role]) => role === roleName);
      const historic = role.history?.find(entry => entry.thread === receipt.thread &&
        Number.isInteger(entry.generation) && entry.records?.includes(deliveryKey(record)));
      return receipt.thread && (receipt.thread === role.thread || historic) && (receipt.turn || pending) &&
        role.worktree === where.worktree && source?.worktree === where.worktree &&
        bound.length === 1 && bound[0][0] === where.worktree &&
        store.canonicalRole(where.root, roleName) === roleName &&
        typeof role.socket === "string" && source.socket === role.socket &&
        (role.endpointMigrations === undefined || Array.isArray(role.endpointMigrations)) &&
        source.migrations === (role.endpointMigrations?.length || 0) &&
        !role.handover && !migrationPending(where, roleName) &&
        (!pending || !store.historicChatRecordExists(where, record)) &&
        (!receipt.workflow || (receipt.workflow.contract === WORKFLOW_CONTRACT &&
          receipt.workflow.registration === (historic
            ? historic.workflowRegistration : workflowRegistration(where, roleName, role)))) &&
        fs.readFileSync(file, "utf8") === snapshot;
    } catch {
      return false;
    }
  }
  return {receipt, source, ownsAttempt, qualified, pending, claim, role, file};
}

// Missing evidence in the bounded history never authorizes another submission.
async function findPendingWorkflowTurn(client, threadId, pending, timeout) {
  const deadline = performance.now() + timeout;
  const turns = await client.call("thread/turns/list", {
    threadId, itemsView: "notLoaded", sortDirection: "desc", limit: WORKFLOW_RECENT_TURNS,
  }, timeout);
  if (!Array.isArray(turns?.data) || turns.data.length > WORKFLOW_RECENT_TURNS) return null;
  let found;
  for (const turn of turns.data) {
    const remaining = Math.ceil(deadline - performance.now());
    if (remaining <= 0 || typeof turn?.id !== "string" || !turn.id) return null;
    const page = await client.call("thread/items/list", {
      threadId, turnId: turn.id, sortDirection: "asc", limit: 1,
    }, remaining);
    if (!Array.isArray(page?.data) || page.data.length > 1) return null;
    const entry = page.data[0];
    if (!entry && !page.nextCursor) continue;
    if (entry?.turnId !== turn.id || !entry.item) return null;
    const {type, clientId, content} = entry.item;
    if (type !== "userMessage" || clientId !== pending.clientMessageId) continue;
    if (!Array.isArray(content) || content.length !== 1) return null;
    const [input] = content;
    if (found || input?.type !== "text" || typeof input.text !== "string" ||
        deliveryKey(input.text) !== pending.inputDigest) return null;
    found = turn;
  }
  return found;
}

async function confirmPendingWorkflowSubmission(where, roleName, record, text, timeout) {
  const store = require("./role-state");
  const {pending, receipt, role, claim, file, ownsAttempt} = readWorkflowClaim(where, roleName, record);
  if (!pending || deliveryKey(deliveryText(role, workflowPrompt(record, text))) !== pending.inputDigest ||
      !ownsAttempt()) return null;
  const client = await connect(role.socket, timeout);
  try {
    const host = await initializeClient(client, true);
    if (!WORKFLOW_CORRELATION_VERSIONS.has(codexHostVersion(host))) return null;
    const {thread} = await client.call("thread/read", {threadId: receipt.thread, includeTurns: false});
    if (thread?.id !== receipt.thread || thread.cwd !== where.worktree) return null;
    const turn = await findPendingWorkflowTurn(client, thread.id, pending, timeout);
    if (!turn || !ownsAttempt()) return null;
    Object.assign(claim, {state: "delivered", turn: turn.id});
    store.writeJsonAtomic(where, file, role);
    return turn.id;
  } finally {
    client.close();
  }
}

function generationMismatch(saved, generation) {
  if (saved.adoption && generation === undefined) return "generation-required";
  if (generation !== undefined && generation !== (saved.generation ?? 0)) return "generation-mismatch";
  return null;
}

function generationRefusal(where, role, record, generation) {
  const store = require("./role-state");
  const saved = store.readJson(path.join(where.root, "codex-roles", role + ".json"), null);
  if (!saved || saved.role !== role || saved.worktree !== where.worktree) return null;
  if (saved.state === "retired") return "role-retired";
  if (saved.generationChange) return "transition-pending";
  const claim = saved.deliveries?.[deliveryKey(record)];
  if (saved.generation && claim?.thread && claim.thread !== saved.thread) return "historical-attempt";
  return generationMismatch(saved, generation);
}

function hasWorkflowAcknowledgement(where, roleName, record) {
  try {
    const {receipt, ownsAttempt, qualified, role} = readWorkflowClaim(where, roleName, record);
    if (role.state !== "managed" || role.generationChange || role.thread !== receipt.thread) return false;
    return !qualified && receipt.state === "delivered" &&
      !require("./role-state").historicChatRecordExists(where, record) && Boolean(ownsAttempt());
  } catch {
    return false;
  }
}

async function observeWorkflowResult(where, roleName, record, timeout, {view = false, observeNative = false} = {}) {
  const {readFinalResult, readE1FinalResult, InvalidFinalResult} = require("./managed-task-result");
  let receipt = {role: roleName, record, state: "unrecorded", thread: null, turn: null};
  let recoveredTurn;
  const field = view ? "viewObservation" : "resultObservation";
  let execution = {state: "unknown"};
  let backgroundTerminals = "unknown";
  let approval = "unknown";
  const report = (state, reason, text) => ({
    ...receipt,
    ...(recoveredTurn && reason !== "ownership-unverified" ? {state: "delivered", turn: recoveredTurn.id} : {}),
    execution: reason === "ownership-unverified" ? {state: "unknown"} : execution,
    ...(observeNative ? {
      backgroundTerminals: reason === "ownership-unverified" ? "unknown" : backgroundTerminals,
      approval,
    } : {}),
    [field]: {state, ...(reason ? {reason} : {text})},
  });
  let source, ownsAttempt, pending;
  try {
    ({receipt, source, ownsAttempt, pending} = readWorkflowClaim(where, roleName, record));
  } catch (error) {
    if (error.code === "ENOENT") return report("unavailable", "no-result-enabled-receipt");
    receipt.state = "unknown";
    return report("unknown", "ownership-unverified");
  }
  if (view && receipt.workflow?.contract !== WORKFLOW_CONTRACT) return report("unknown", "no-qualified-receipt");
  if (!source) return report("unavailable", "no-result-enabled-receipt");
  if (receipt.state === "unknown" && !pending) return report("unknown", "submission-unknown");
  if (!ownsAttempt()) return report("unknown", "ownership-unverified");

  let client;
  try {
    client = await connect(source.socket, timeout);
    const host = await initializeClient(client, true);
    if (receipt.workflow && codexHostVersion(host) !== WORKFLOW_HOST_VERSION) {
      return report("unknown", "unsupported-host-version");
    }
    const {thread} = await client.call("thread/read", {threadId: receipt.thread, includeTurns: false});
    if (thread?.id !== receipt.thread || thread.cwd !== where.worktree) {
      return report("unknown", "ownership-unverified");
    }
    if (pending && !WORKFLOW_CORRELATION_VERSIONS.has(codexHostVersion(host))) {
      return report("unknown", "submission-unknown");
    }
    const turn = pending
      ? await findPendingWorkflowTurn(client, receipt.thread, pending, timeout)
      : await findObservedTurn(client, receipt, timeout, view ? "full" : "notLoaded");
    if (!ownsAttempt()) return report("unknown", "ownership-unverified");
    if (pending && !turn) return report("unknown", "submission-unknown");
    if (pending) recoveredTurn = turn;
    if (view) return Array.isArray(turn?.items) ? {...receipt, viewObservation: {state: "available", turn}}
      : report("unknown", "observation-unavailable");
    if (observeNative && turn) {
      backgroundTerminals = await readBackgroundTerminals(client, {threadId: receipt.thread, limit: 1});
      if (!ownsAttempt()) return report("unknown", "ownership-unverified");
    }
    const state = nativeTurnState(turn);
    if (state === "inProgress") {
      if (observeNative && thread.status?.type === "active" && Array.isArray(thread.status.activeFlags)) {
        approval = thread.status.activeFlags.includes("waitingOnApproval") ? "waiting" : "none-observed";
      }
      execution = {state: "running"};
      return report("pending", "turn-in-progress");
    }
    if (state === "resource-exhausted") {
      execution = {state: "blocked", reason: state};
      return report("unavailable", "turn-failed");
    }
    if (state === "failed" || state === "interrupted") {
      const reason = state === "failed" && turn.error?.codexErrorInfo === "modelNotFound"
        ? "model-unavailable" : state;
      execution = {state: "failed", reason};
      return report("unavailable", "turn-failed");
    }
    if (state !== "completed") return report("unknown", "observation-unavailable");
    execution = {state: "completed"};
    const original = recoveredTurn ? {...receipt, state: "delivered", turn: recoveredTurn.id} : receipt;
    const {text} = original.workflow?.contract === WORKFLOW_CONTRACT
      ? await readE1FinalResult(client, original, timeout)
      : await readFinalResult(client, original, "attemptId");
    if (!ownsAttempt()) return report("unknown", "ownership-unverified");
    return report("available", undefined, text);
  } catch (error) {
    if (!ownsAttempt()) return report("unknown", "ownership-unverified");
    if (error instanceof InvalidFinalResult) return report("unavailable", "no-valid-final-result");
    return report("unknown", "observation-unavailable");
  } finally {
    client?.close();
  }
}

function listManagedRoles(where) {
  const fs = require('node:fs');
  const store = require('./role-state');
  const directory = path.join(where.root, 'codex-roles');
  let files;
  try {
    files = fs.readdirSync(directory, {withFileTypes: true});
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const bindings = store.readRoles(where.root);
  const rows = files.filter(file => file.name.endsWith('.json')).map(file => {
    const role = file.name.slice(0, -5);
    const row = {role, state: 'invalid', worktree: null, thread: null, socket: null, parked: store.recordedPark(where, role)};
    let entry;
    try {
      if (!file.isFile()) return {...row, error: 'unreadable-registration'};
      entry = JSON.parse(fs.readFileSync(path.join(directory, file.name), 'utf8'));
    } catch {
      return {...row, error: 'unreadable-registration'};
    }
    for (const key of ['worktree', 'thread', 'socket']) {
      if (typeof entry?.[key] === 'string' && entry[key]) row[key] = entry[key];
    }
    if (entry?.state === 'retired') return {...row, error: 'retired'};
    if (entry?.generationChange) return {...row, error: 'transition-pending'};
    if (entry?.state === 'creation-pending') return {...row, error: 'creation-pending'};
    if (entry?.state !== 'managed' || entry.role !== role || !row.worktree || !row.thread || !row.socket) {
      return {...row, error: 'invalid-registration'};
    }
    if (bindings[row.worktree] !== role || Object.values(bindings).filter(value => value === role).length !== 1) {
      return {...row, error: 'binding-mismatch'};
    }
    row.state = 'managed';
    return row;
  });
  return rows.sort((a, b) => a.role < b.role ? -1 : a.role > b.role ? 1 : 0);
}

async function run(args) {
  if (["doctor", "reset", "retire", "adopt"].includes(args[0])) {
    return require("./codex-generation").run(args, {connect, initializeClient, workflowRegistration});
  }
  const onboarding = require("./codex-onboarding");
  if (onboarding.actions.includes(args[0])) {
    const workflowHost = {
      version: WORKFLOW_HOST_VERSION,
      identify: async client => codexHostVersion(await initializeClient(client, true)),
    };
    return onboarding.run(args, {connect, workflowHost});
  }
  const managedOwner = require("./managed-role-owner");
  let client;
  let reservation;
  let roleLock;
  let registrationLock;
  let sharedRegistrationLock;
  try {
    const action = args.shift();
    if (action === "drain") throw Error("chat-driven drain is retired; submit an explicit delivery.");
    if (!["list", "status", "start", "deliver", "result", "handover", "recover", "capabilities", "view"].includes(action)) throw Error("Usage: keel codex list|status|start|deliver|result|view|capabilities|handover|recover [--socket path] [--role name] [--repo path] [--thread id] [--timeout ms] [--json]");
    const options = {socket: path.join(process.env.CODEX_HOME || path.join(os.homedir(), ".codex"), "app-server-control/app-server-control.sock"), timeout: 5000, repo: process.cwd()};
    let explicitSocket = false;
    let explicitTimeout = false;
    while (args.length) {
      const flag = args.shift();
      if (action === "list" && !["--repo", "--json"].includes(flag)) throw Error("Usage: keel codex list [--repo path] [--json]");
      if (["result", "view", "capabilities"].includes(action) &&
          !["--repo", "--role", "--timeout", "--json", ...(action === "capabilities" ? [] : ["--record"])].includes(flag)) {
        throw Error(`${action} is read-only and accepts no ${flag}`);
      }
      if (flag === "--json") options.json = true;
      else if (flag === "--observe") options.observe = true;
      else if (flag === "--expect-result") options.expectResult = true;
      else if (["--socket", "--thread", "--timeout", "--role", "--repo", "--record", "--text", "--note", "--approvals-reviewer", "--workflow-contract", "--registration", "--request-digest", "--generation"].includes(flag)) {
        const value = args.shift();
        if (!value || value.startsWith("--")) throw Error(`${flag} needs a value`);
        options[flag.slice(2)] = value;
        if (flag === "--socket") explicitSocket = true;
        if (flag === "--timeout") explicitTimeout = true;
      } else throw Error(`Unknown argument ${flag}`);
    }
    if (options.observe && (action !== "status" || !options.role || !options.record)) {
      throw Error("--observe needs status with --role and --record");
    }
    if (options.expectResult && action !== "deliver") {
      throw Error("--expect-result is only accepted by deliver");
    }
    if (options.generation !== undefined && action !== "deliver") throw Error("--generation is only accepted by deliver");
    const generation = require("./codex-generation").parseGeneration(options.generation);
    const contract = options["workflow-contract"];
    const registration = options.registration;
    const requestDigest = options["request-digest"];
    if (contract || registration || requestDigest) {
      if (action !== "deliver" || !options.expectResult) throw Error("workflow options require deliver --expect-result");
      if (contract !== WORKFLOW_CONTRACT) throw Error("unsupported workflow contract");
      if (!SHA256.test(registration ?? "") || !SHA256.test(requestDigest ?? "")) {
        throw Error("workflow contract needs SHA-256 --registration and --request-digest");
      }
    }
    if (action === "capabilities" && !options.role) throw Error("capabilities needs --role");
    const requestedReviewer = options["approvals-reviewer"];
    if (requestedReviewer && !["user", "auto_review"].includes(requestedReviewer)) throw Error("approvals-reviewer must be user or auto_review");
    if (requestedReviewer && action !== "start") throw Error("--approvals-reviewer is only accepted by start");
    const ms = Number(options.timeout);
    if (!Number.isInteger(ms) || ms < 50 || ms > 60000) throw Error("timeout must be 50–60000 milliseconds");
    const fs = require("node:fs");
    const store = require("./role-state");
    if (action === "result" || action === "view") {
      if (!options.role || !options.record) throw Error(`${action} needs --role and --record`);
      store.checkName(options.role, "Role");
      const where = store.requireLocation(path.resolve(options.repo));
      store.requireExclusive(where);
      const {execution, ...result} = await observeWorkflowResult(where, options.role, options.record, ms, {view: action === "view"});
      if (action === "view") {
        process.stdout.write(JSON.stringify(result) + "\n");
        return 0;
      }
      const observation = result.resultObservation;
      const detail = observation.reason ? ` (${observation.reason})` : `\n${observation.text}`;
      process.stdout.write((options.json ? JSON.stringify(result)
        : `Codex result ${result.record}: ${observation.state}${detail}`) + "\n");
      return 0;
    }
    if (action === "list") {
      const roles = listManagedRoles(store.requireLocation(path.resolve(options.repo)));
      process.stdout.write(JSON.stringify({roles}) + "\n");
      return 0;
    }
    let where, file, recorded;
    if (options.role) {
      store.checkName(options.role, "Role");
      where = store.requireLocation(path.resolve(options.repo));
      store.requireExclusive(where);
      if (action === "start" && options.role === "keel") throw Error("Role name keel is reserved");
      if (action === "start" && store.canonicalRole(where.root, options.role) !== options.role) throw Error("Role was renamed; bind its current name before starting a managed thread");
      if (action === "start") {
        sharedRegistrationLock = managedOwner.acquireRegistration(where, options.role, "codex");
      } else if (["deliver", "handover", "recover"].includes(action)) {
        managedOwner.assertNoCompetingRegistration(where, options.role, "codex");
      }
      file = path.join(where.root, "codex-roles", `${options.role}.json`);
      if (fs.existsSync(file)) recorded = JSON.parse(fs.readFileSync(file, "utf8"));
      if (action === "start" && store.currentRole(where) && store.currentRole(where) !== options.role) throw Error("worktree already belongs to a different role");
      if (action === "start" && recorded) throw Error(`managed role ${options.role} already exists; no new thread started`);
      if (action !== "start") {
        if (!recorded || (recorded.state !== "managed" &&
            !(action === "status" && options.record && recorded.state === "retired"))) {
          throw Error("managed role not found, retired or creation outcome unknown");
        }
        if (recorded.generationChange && action !== "status") throw Error("role transition pending");
        if (recorded.worktree !== where.worktree) throw Error("managed role worktree mismatch");
        if (explicitSocket && options.socket !== recorded.socket) throw Error("managed role endpoint mismatch");
        if (contract && options.thread && options.thread !== recorded.thread) throw Error("managed role thread mismatch");
        options.socket = recorded.socket;
        options.thread = recorded.thread;
      }
    }
    if (action === "capabilities") {
      process.stdout.write(JSON.stringify(await workflowCapabilities(where, options.role, recorded, ms)) + "\n");
      return 0;
    }
    if (action === "status" && options.record) {
      if (!recorded || recorded.role !== options.role) throw Error("delivery receipt needs an owned --role");
      const receipt = deliveryReceipt(recorded, options.record);
      if (options.observe) {
        if (!receipt.workflow) {
          receipt.observation = await observeDelivery(receipt, recorded, ms);
        } else {
          const unknown = {state: "unknown", backgroundTerminals: "unknown"};
          receipt.observation = unknown;
          try {
            const owns = () => receipt.workflow.contract === WORKFLOW_CONTRACT &&
              receipt.workflow.registration === workflowRegistration(where, options.role, recorded) &&
              receipt.thread === recorded.thread &&
              JSON.stringify(JSON.parse(fs.readFileSync(file, "utf8"))) === JSON.stringify(recorded);
            if (owns()) {
              const observed = await observeDelivery(receipt, recorded, ms);
              if (owns()) receipt.observation = observed;
            }
          } catch {
            // The local receipt remains readable when live ownership cannot be established.
          }
        }
      }
      const native = receipt.observation;
      const suffix = native ? `, native turn ${native.state}, background terminals ${native.backgroundTerminals}` : "";
      process.stdout.write((options.json ? JSON.stringify(receipt)
        : `Codex delivery ${receipt.record}: ${receipt.state}${receipt.thread ? ` (thread ${receipt.thread})` : ""}${suffix}`) + "\n");
      return 0;
    }
    let priorReceipt;
    let workflow;
    if (action === "start" && !options.role) throw Error("start needs --role");
    if (["deliver", "handover", "recover"].includes(action)) {
      if (!recorded) throw Error("operation needs a managed --role");
      const candidateLock = `${file}.lock`;
      const fd = fs.openSync(candidateLock, "wx"); fs.closeSync(fd);
      roleLock = candidateLock;
      // A contender may have read before another process finished its claim.
      // The durable decision must be read under the lock this call now owns.
      recorded = JSON.parse(fs.readFileSync(file, "utf8"));
      if (recorded.generationChange || recorded.thread !== options.thread) throw Error("generation changed or transition pending");
      if (recorded.state !== "managed" || recorded.role !== options.role || recorded.worktree !== where.worktree || recorded.socket !== options.socket) throw Error("managed role identity changed before operation lock");
      if (action === "deliver") {
        if (!options.record || !options.text) throw Error("deliver needs --record and --text");
        const refusal = generationMismatch(recorded, generation);
        if (refusal) throw Error(refusal + "; check the active registration with doctor");
        priorReceipt = deliveryReceipt(recorded, options.record);
        if (recorded.generation && priorReceipt.thread && priorReceipt.thread !== recorded.thread) {
          throw Error("historical delivery is read-only; query its original result");
        }
        if (priorReceipt.state === "unknown") {
          const turn = options.expectResult && !contract
            && await confirmPendingWorkflowSubmission(where, options.role, options.record, options.text, ms);
          if (!turn) throw Error("delivery outcome unknown; claim retained, no retry started");
          process.stdout.write(JSON.stringify({state: "already-delivered", turn}) + "\n");
          return 0;
        }
        if (priorReceipt.workflow && !contract) throw Error("attempt requires its recorded workflow contract");
        if (contract) {
          if (registration !== workflowRegistration(where, options.role, recorded)) {
            throw Error("workflow registration mismatch; no turn started");
          }
          workflow = {contract, registration, requestDigest, textDigest: deliveryKey(options.text),
            hostVersion: WORKFLOW_HOST_VERSION};
        }
        if (options.expectResult) {
          if (/[\\/]/.test(options.record)) throw Error("--expect-result needs an attempt ID without path separators");
          if (store.historicChatRecordExists(where, options.record)) throw Error("workflow result attempt ID belongs to an existing chat record");
          if (priorReceipt.state === "delivered" &&
              !recorded.deliveries[deliveryKey(options.record)].workflowResultSource) {
            throw Error("attempt was already delivered without a workflow result");
          }
        }
        if (workflow && priorReceipt.state === "delivered") {
          if (!priorReceipt.workflow || priorReceipt.thread !== recorded.thread) {
            throw Error("prior receipt is outside the workflow replay boundary");
          }
          if (Object.keys(workflow).some(key => workflow[key] !== priorReceipt.workflow[key])) {
            throw Error("workflow request conflict; no turn started");
          }
          process.stdout.write(JSON.stringify({...priorReceipt, state: "already-delivered"}) + "\n");
          return 0;
        }
      }
      if (action === "handover" && !options.note) throw Error("handover needs --note");
    }
    if (action === "start") {
      const directory = path.dirname(file); fs.mkdirSync(directory, {recursive: true});
      const candidate = path.join(directory, ".registration.lock");
      const fd = fs.openSync(candidate, "wx"); fs.closeSync(fd); registrationLock = candidate;
      if (fs.existsSync(file)) throw Error("managed role already exists or creation outcome unknown");
    }
    if (action === "handover" && (recorded?.registration || recorded?.workflowUpgrades || recorded?.adoption)) {
      throw Error("registered frontend handover requires separate successor authorization; no replacement started");
    }
    const savedPolicy = onboarding.policyFor(recorded);
    // Recovery can restore runtimeWorkspaceRoots even for legacy role records.
    const needsExperimentalApi = action === "recover" || requestedReviewer || recorded?.approvalsReviewer || savedPolicy;
    client = await connect(options.socket, ms);
    const host = await initializeClient(client, needsExperimentalApi);
    if (workflow && codexHostVersion(host) !== WORKFLOW_HOST_VERSION) {
      throw Error(`unsupported Codex host version; workflow requires ${WORKFLOW_HOST_VERSION}`);
    }
    const result = {socket: options.socket, host};
    function verifyReviewerPolicy(reply, reviewer) {
      if (!reviewer) return;
      if (reply.approvalsReviewer !== reviewer) throw Error("Codex thread reviewer mismatch; original identity retained");
      if (reply.approvalPolicy !== "on-request") throw Error("Codex thread approval policy mismatch; original identity retained");
      if (reply.sandbox?.type !== "workspaceWrite") throw Error("Codex thread sandbox mismatch; original identity retained");
    }
    async function initializeThread(thread, reviewer, generation) {
      // Native metadata writes materialize fresh persistent threads without a
      // model turn. Blank thread/start alone has no durable rollout yet.
      const {newThreadTitle} = require("./codex-thread-title");
      await client.call("thread/name/set", {threadId: thread.id, name: newThreadTitle(options.role, thread, generation)});
      if (reviewer) await client.call("thread/settings/update", {threadId: thread.id, approvalsReviewer: reviewer, approvalPolicy: "on-request"});
      const verified = (await client.call("thread/read", {threadId: thread.id, includeTurns: false})).thread;
      if (!verified || verified.id !== thread.id || verified.cwd !== where.worktree) {
        throw Error("initialized managed role identity mismatch");
      }
    }
    if (action === "start") {
      const reviewerPolicy = requestedReviewer ? {approvalsReviewer: requestedReviewer} : {};
      fs.mkdirSync(path.dirname(file), {recursive: true});
      const fd = fs.openSync(file, "wx");
      fs.writeFileSync(fd, JSON.stringify({state: "creation-pending", role: options.role, worktree: where.worktree, socket: options.socket, ...reviewerPolicy}));
      fs.closeSync(fd);
      reservation = file;
      const started = await client.call("thread/start", {cwd: where.worktree, sandbox: "workspace-write", approvalPolicy: "on-request", serviceName: "keel", ...reviewerPolicy});
      const thread = started.thread;
      if (!thread || !thread.id || thread.cwd !== where.worktree) throw Error("Codex created thread with unexpected identity");
      store.writeJsonAtomic(where, file, {state: "creation-pending", role: options.role, thread: thread.id, worktree: where.worktree, socket: options.socket, ...reviewerPolicy});
      verifyReviewerPolicy(started, requestedReviewer);
      await initializeThread(thread, requestedReviewer, 0);
      const entry = {state: "managed", role: options.role, thread: thread.id, worktree: where.worktree, socket: options.socket, ...reviewerPolicy};
      if (started.approvalPolicy && started.sandbox?.type && started.approvalsReviewer) {
        entry.generationPolicy = onboarding.policyOf(started);
      }
      store.writeJsonAtomic(where, file, entry);
      store.setRole(where, options.role);
      Object.assign(result, entry);
    } else if (action === "recover") {
      const original = (await client.call("thread/read", {threadId: recorded.thread, includeTurns: false})).thread;
      if (!original || original.id !== recorded.thread) throw Error("managed role identity mismatch; no recovery attempted");
      if (!original.status || !["idle", "active", "notLoaded"].includes(original.status.type)) throw Error("managed role state is not verified; no recovery attempted");
      if (original.status.type === "active") {
        Object.assign(result, {state: "waiting", thread: recorded.thread});
      } else {
        // Native writer ownership decides whether the original id can resume.
        // Restore only the recorded execution cwd; never rewrite role claims.
        const resumed = await client.call("thread/resume", {threadId: recorded.thread, excludeTurns: true, cwd: recorded.worktree, ...(savedPolicy ? (savedPolicy.runtimeWorkspaceRoots !== undefined ? {runtimeWorkspaceRoots: savedPolicy.runtimeWorkspaceRoots} : {}) : {runtimeWorkspaceRoots: [recorded.worktree]}), serviceName: "keel", ...(!savedPolicy && recorded.approvalsReviewer ? {approvalsReviewer: recorded.approvalsReviewer} : {})}, explicitTimeout ? ms : Math.max(ms, 15000));
        if (!resumed.thread || resumed.thread.id !== recorded.thread || resumed.thread.cwd !== recorded.worktree) throw Error("recovered managed role identity mismatch; original registry retained");
        if (savedPolicy) onboarding.verifyPolicy(resumed, savedPolicy);
        else if (resumed.approvalPolicy !== "on-request") throw Error("recovered thread approval policy mismatch; original registry retained");
        if (!savedPolicy && resumed.sandbox?.type !== "workspaceWrite") throw Error("recovered thread sandbox mismatch; original registry retained");
        if (recorded.approvalsReviewer && resumed.approvalsReviewer !== recorded.approvalsReviewer) throw Error("recovered thread reviewer mismatch; original registry retained");
        if (resumed.thread.status?.type !== "idle") throw Error("recovered thread is not verified idle; original registry retained");
        Object.assign(result, {state: "recovered", thread: recorded.thread, worktree: recorded.worktree});
      }
    } else if (["deliver", "handover"].includes(action)) {
      let thread = (await client.call("thread/read", {threadId: recorded.thread, includeTurns: false})).thread;
      const owned = value => value && value.id === recorded.thread && value.cwd === recorded.worktree;
      if (!owned(thread)) throw Error("managed role identity mismatch");
      if (priorReceipt?.state === "delivered") {
        Object.assign(result, {state: "already-delivered", turn: priorReceipt.turn});
      } else {
        if (action === "deliver" && thread.status && (thread.status.type === "notLoaded" || ((recorded.approvalsReviewer || savedPolicy) && thread.status.type === "idle"))) {
          // Only this recorded owned identity may be loaded. Keep this same
          // connection alive through the subsequent turn/start and preserve
          // saved sandbox/approval settings. An explicitly chosen reviewer
          // belongs to the managed role and follows its later deliveries.
          const resumed = await client.call("thread/resume", {threadId: recorded.thread, excludeTurns: true, ...(!savedPolicy ? {serviceName: "keel", ...(recorded.approvalsReviewer ? {approvalsReviewer: recorded.approvalsReviewer} : {})} : {})}, explicitTimeout ? ms : Math.max(ms, 15000));
          thread = resumed.thread;
          if (!owned(thread)) throw Error("resumed managed role identity mismatch");
          if (thread.status?.type === "idle") {
            if (savedPolicy) onboarding.verifyPolicy(resumed, savedPolicy);
            else verifyReviewerPolicy(resumed, recorded.approvalsReviewer);
          }
        }
        if (!thread.status || !["idle", "active"].includes(thread.status.type)) {
          throw Error("managed role state is not verified idle or active; no work started");
        }
        if (thread.status.type === "active") {
          Object.assign(result, {state: "waiting", thread: recorded.thread});
        } else if (action === "deliver") {
          const claims = recorded.deliveries ?? {};
          const key = deliveryKey(options.record);
          const claim = claims[key] = {record: options.record, state: "pending", thread: recorded.thread};
          const resultSource = {socket: recorded.socket, migrations: recorded.endpointMigrations?.length || 0};
          let prompt = options.text;
          if (workflow) claim.workflow = workflow;
          if (options.expectResult) {
            claim.workflowResultSource = {...resultSource, worktree: recorded.worktree};
            prompt = workflowPrompt(options.record, prompt);
          }
          const text = deliveryText(recorded, prompt);
          const correlate = options.expectResult && !workflow && WORKFLOW_CORRELATION_VERSIONS.has(codexHostVersion(host));
          const clientUserMessageId = correlate ? crypto.randomUUID() : null;
          if (clientUserMessageId) {
            claim.workflowResultSource.submission = {clientMessageId: clientUserMessageId, inputDigest: deliveryKey(text)};
          }
          recorded.deliveries = claims;
          store.writeJsonAtomic(where, file, recorded);
          const turn = (await client.call("turn/start", {
            threadId: recorded.thread,
            ...(!savedPolicy && recorded.approvalsReviewer ? {approvalsReviewer: recorded.approvalsReviewer} : {}),
            ...(clientUserMessageId ? {clientUserMessageId} : {}),
            input: [{type: "text", text}],
          })).turn;
          if (!turn || !turn.id) throw Error("Codex returned no turn identity; claim retained");
          Object.assign(claim, {state: "delivered", turn: turn.id});
          store.writeJsonAtomic(where, file, recorded);
          Object.assign(result, workflow ? deliveryReceipt(recorded, options.record) : {state: "delivered", turn: turn.id});
        } else {
          if (recorded.handover) throw Error("handover outcome unknown; no successor started");
          recorded.handover = {state: "pending", note: options.note};
          store.writeJsonAtomic(where, file, recorded);
          const successor = await client.call("thread/start", {cwd: recorded.worktree, sandbox: "workspace-write", approvalPolicy: "on-request", serviceName: "keel", ...(recorded.approvalsReviewer ? {approvalsReviewer: recorded.approvalsReviewer} : {})});
          const next = successor.thread;
          if (!next || !next.id || next.cwd !== recorded.worktree) throw Error("successor identity mismatch; handover retained");
          recorded.handover.thread = next.id;
          store.writeJsonAtomic(where, file, recorded);
          verifyReviewerPolicy(successor, recorded.approvalsReviewer);
          await initializeThread(next, recorded.approvalsReviewer);
          const history = [...(recorded.history || []), {thread: recorded.thread, note: options.note}];
          delete recorded.handover;
          Object.assign(recorded, {thread: next.id, history, note: options.note});
          store.writeJsonAtomic(where, file, recorded);
          Object.assign(result, {state: "handed-over", thread: next.id, note: options.note});
        }
      }
    } else if (options.thread) {
      result.thread = (await client.call("thread/read", {threadId: options.thread, includeTurns: false})).thread;
      if (recorded && (result.thread.id !== recorded.thread || result.thread.cwd !== recorded.worktree)) throw Error("managed role identity mismatch");
    }
    process.stdout.write((options.json ? JSON.stringify(result) : `Codex host connected: ${host.userAgent}${result.role ? `; role ${result.role}: ${result.thread}` : ""}`) + "\n");
    return 0;
  } catch (error) {
    process.stderr.write(`keel codex: ${error.message}${reservation ? "; creation record retained to prevent duplicate start" : ""}\n`);
    return 1;
  } finally {
    if (client) client.close();
    if (roleLock) require("node:fs").rmSync(roleLock, {force: true});
    if (registrationLock) require("node:fs").rmSync(registrationLock, {force: true});
    if (sharedRegistrationLock) require("node:fs").rmSync(sharedRegistrationLock, {force: true});
  }
}
function deliverRecord(worktree, role, record, prompt, {expectResult = false, generation} = {}) {
  const {execFile} = require('node:child_process');
  return new Promise(resolve => {
    execFile(process.execPath, [
      path.resolve(__dirname, '../../bin/keel.js'), 'codex', 'deliver',
      '--repo', worktree, '--role', role, '--record', record, '--text', prompt, '--json',
      ...(expectResult ? ['--expect-result'] : []),
      ...(generation !== undefined ? ['--generation', String(generation)] : []),
    ], {encoding: 'utf8', timeout: 40000}, (error, stdout, stderr) => {
      if (error) {
        // The child error's command includes the addressed message.
        resolve({error: stderr.trim() || `Codex delivery subprocess failed (${error.code ?? error.signal ?? 'unknown status'})`});
        return;
      }
      try {
        resolve(JSON.parse(stdout));
      } catch {
        resolve({error: 'Codex delivery subprocess returned invalid JSON'});
      }
    });
  });
}

module.exports = {connect, refreshHooks, run, observeWorkflowResult, deliverRecord, hasWorkflowAcknowledgement, generationRefusal};
