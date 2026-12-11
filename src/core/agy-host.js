'use strict';

const { spawn, execFile } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const store = require('./chat/store');
const managedOwner = require('./managed-role-owner');

const VALID_MODES = new Set(['default', 'accept-edits', 'auto', 'plan']);
const TURN_LIMIT_REASONS = new Set(['max_tokens', 'max_turn_requests']);
const DEFAULT_CONTROL_TIMEOUT_MS = 15000;
const DEFAULT_PROMPT_TIMEOUT_MS = 120000;
const USAGE = 'Usage: keel agy list|status|start|deliver|result|handover|drain [--repo path] [--role name] [--mode default|accept-edits|auto|plan] [--model id] [--record id] [--text prompt] [--note text] [--timeout ms] [--json]';

function envMs(name, fallback) {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed >= 50 ? parsed : fallback;
}

function defaultLogFile() {
  if (process.env.KEEL_AGY_LOG_FILE) return process.env.KEEL_AGY_LOG_FILE;
  const uid = typeof process.getuid === 'function' ? process.getuid() : 'user';
  const dir = path.join(os.tmpdir(), `keel-agy-${uid}`);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  return path.join(dir, 'acp.log');
}

function acpInvocation() {
  const executable = process.env.KEEL_AGY_BIN || 'agy';
  const args = ['acp', '--stdio', '--sandbox', '--disable-telemetry', '--log-file', defaultLogFile()];
  return { executable, args };
}

function connectAcp({ controlTimeoutMs = DEFAULT_CONTROL_TIMEOUT_MS } = {}) {
  const { executable, args } = acpInvocation();
  const proc = spawn(executable, args, { stdio: ['pipe', 'pipe', 'pipe'] });
  let seq = 0;
  let buffer = '';
  let closed = false;
  let stderr = '';
  const pending = new Map();
  let turnChunks = [];
  let turnSessionId = null;
  let turnPermissionRequests = [];

  function failAll(error) {
    if (closed) return;
    closed = true;
    for (const entry of pending.values()) {
      clearTimeout(entry.timer);
      entry.reject(error);
    }
    pending.clear();
  }

  function writeJson(obj) {
    if (closed || !proc.stdin.writable) throw Error('AGY ACP host disconnected');
    proc.stdin.write(JSON.stringify(obj) + '\n');
  }

  function handleMessage(msg) {
    if (msg.id !== undefined && typeof msg.method === 'string') {
      if (msg.method === 'session/request_permission') {
        const toolCall = msg.params?.toolCall || {};
        turnPermissionRequests.push({
          title: typeof toolCall.title === 'string' ? toolCall.title : 'unapproved tool call',
          kind: typeof toolCall.kind === 'string' ? toolCall.kind : null,
        });
        try {
          writeJson({
            jsonrpc: '2.0',
            id: msg.id,
            result: { outcome: { outcome: 'cancelled' } },
          });
        } catch {}
      } else {
        try {
          writeJson({
            jsonrpc: '2.0',
            id: msg.id,
            error: { code: -32601, message: `Method not supported by Keel ACP client: ${msg.method}` },
          });
        } catch {}
      }
      return;
    }

    if (msg.id !== undefined && pending.has(msg.id)) {
      const entry = pending.get(msg.id);
      pending.delete(msg.id);
      clearTimeout(entry.timer);
      if (msg.error) entry.reject(Error(msg.error.message || `AGY ACP error ${msg.error.code}`));
      else entry.resolve(msg.result);
      return;
    }

    if (msg.method === 'session/update') {
      const update = msg.params?.update;
      if (msg.params?.sessionId === turnSessionId && update?.sessionUpdate === 'agent_message_chunk'
          && typeof update.content?.text === 'string') {
        turnChunks.push(update.content.text);
      }
    }
  }

  proc.stdout.setEncoding('utf8');
  proc.stdout.on('data', (chunk) => {
    buffer += chunk;
    let idx;
    while ((idx = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      let parsed;
      try {
        parsed = JSON.parse(line);
      } catch {
        continue;
      }
      handleMessage(parsed);
    }
  });

  proc.stderr.setEncoding('utf8');
  proc.stderr.on('data', (chunk) => {
    stderr += chunk;
    if (stderr.length > 8192) stderr = stderr.slice(-8192);
  });

  proc.on('error', (error) => {
    failAll(Error(`AGY ACP launch failed: ${error.code === 'ENOENT' ? `${executable} is not on PATH` : error.message}`));
  });

  proc.on('exit', (code, signal) => {
    const detail = stderr.trim().split('\n')[0];
    failAll(Error(`AGY ACP exited (${code ?? signal ?? 'unknown'})${detail ? `: ${detail}` : ''}`));
  });

  function call(method, params, timeoutMs = controlTimeoutMs) {
    return new Promise((resolve, reject) => {
      if (closed) return reject(Error('AGY ACP host disconnected'));
      const id = ++seq;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(Error(`AGY ACP ${method} timeout after ${timeoutMs}ms`));
      }, timeoutMs);
      pending.set(id, { resolve, reject, timer });
      try {
        writeJson({ jsonrpc: '2.0', id, method, params });
      } catch (error) {
        pending.delete(id);
        clearTimeout(timer);
        reject(error);
      }
    });
  }

  function close() {
    if (closed) return Promise.resolve();
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        closed = true;
        resolve();
      };
      proc.once('exit', done);
      try { proc.stdin.end(); } catch {}
      try { proc.kill('SIGTERM'); } catch {}
      setTimeout(() => {
        if (!settled) {
          try { proc.kill('SIGKILL'); } catch {}
          done();
        }
      }, 2000).unref();
    });
  }

  return {
    call,
    close,
    resetTurnCapture(sessionId) {
      turnSessionId = sessionId;
      turnChunks = [];
      turnPermissionRequests = [];
    },
    turnCapture() {
      return {
        text: turnChunks.join(''),
        permissionRequests: [...turnPermissionRequests],
      };
    },
  };
}

function roleDir(where) {
  return path.join(where.root, 'agy-roles');
}

function roleFile(where, role) {
  return path.join(roleDir(where), `${role}.json`);
}

function roleLockFile(where, role) {
  return path.join(roleDir(where), `${role}.lock`);
}

function pidIsGone(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return false;
  } catch (error) {
    return error.code === 'ESRCH';
  }
}

function readRoleLock(lockPath) {
  try {
    const stat = fs.lstatSync(lockPath);
    if (stat.isFile()) {
      const owner = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      return { legacy: true, pid: owner?.pid };
    }
    if (!stat.isDirectory()) return {};
    const entries = fs.readdirSync(lockPath);
    if (entries.length === 0) return { empty: true };
    const [name] = entries;
    if (entries.length !== 1 || !/^[0-9a-f-]{36}\.json$/.test(name)) return {};
    const owner = JSON.parse(fs.readFileSync(path.join(lockPath, name), 'utf8'));
    return { name, pid: owner?.pid };
  } catch (error) {
    // A partial legacy lock or unreadable owner is still a possible holder.
    return error.code === 'ENOENT' ? null : {};
  }
}

function removeRoleLock(lockPath, { name, legacy }) {
  if (name || legacy) {
    try {
      fs.unlinkSync(legacy ? lockPath : path.join(lockPath, name));
    } catch (error) {
      const replacedByDirectory = legacy && error.code === 'EPERM'
        && fs.lstatSync(lockPath, { throwIfNoEntry: false })?.isDirectory();
      if (!replacedByDirectory && !['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) throw error;
    }
  }
  if (legacy) return;

  // A successor always publishes a populated directory, which rmdir cannot remove.
  try {
    fs.rmdirSync(lockPath);
  } catch (error) {
    if (!['ENOENT', 'ENOTDIR', 'ENOTEMPTY', 'EEXIST'].includes(error.code)) throw error;
  }
}

function acquireRoleLock(where, role, operation) {
  const lockPath = roleLockFile(where, role);
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  const staging = fs.mkdtempSync(path.join(path.dirname(lockPath), `.${role}.lock-`));
  const name = `${randomUUID()}.json`;
  const payload = JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString(), operation });
  let published = false;
  try {
    fs.writeFileSync(path.join(staging, name), payload);
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        fs.renameSync(staging, lockPath);
        published = true;
        return { path: lockPath, name };
      } catch (error) {
        if (!['EEXIST', 'ENOTEMPTY', 'ENOTDIR', 'EISDIR', 'EPERM', 'EACCES'].includes(error.code)) throw error;
        const current = readRoleLock(lockPath);
        if (!current) {
          if (error.code === 'EPERM' || error.code === 'EACCES') throw error;
          continue;
        }
        if (attempt > 0 || (!current.empty && !pidIsGone(current.pid))) return null;
        removeRoleLock(lockPath, current);
      }
    }
    return null;
  } finally {
    if (!published) fs.rmSync(staging, { recursive: true, force: true });
  }
}

function releaseRoleLock(lock) {
  if (!lock) return;
  try { removeRoleLock(lock.path, lock); } catch {}
}

function verifyUniqueBinding(where, role) {
  const bindings = store.readRoles(where.root);
  const matching = Object.entries(bindings).filter(([, name]) => name === role).map(([wt]) => wt);
  return matching.length === 1 && path.resolve(matching[0]) === path.resolve(where.worktree);
}

function deliveryReceipt(recorded, recordId) {
  const delivery = {
    record: recordId,
    role: recorded.role,
    sessionId: recorded.sessionId || null,
  };
  const claims = recorded.deliveries === undefined ? {} : recorded.deliveries;
  if (!claims || typeof claims !== 'object' || Array.isArray(claims)) {
    return { ...delivery, state: 'unknown' };
  }
  if (!Object.hasOwn(claims, recordId)) {
    return { ...delivery, state: 'not-delivered' };
  }
  const claim = claims[recordId];
  const missingWorkflowSession = claim?.expectResult === true
    && (typeof claim.sessionId !== 'string' || !claim.sessionId.trim());
  const invalidStopReason = Object.hasOwn(claim ?? {}, 'stopReason')
    && (claim.expectResult !== true || claim.state !== 'delivered' || Object.hasOwn(claim, 'result')
      || !TURN_LIMIT_REASONS.has(claim.stopReason));
  if (claim?.record !== recordId || missingWorkflowSession || invalidStopReason
      || !['pending', 'permission-blocked', 'delivered'].includes(claim.state)) {
    return { ...delivery, state: 'unknown' };
  }
  return {
    ...delivery,
    sessionId: claim.sessionId || delivery.sessionId,
    state: claim.state,
    ...(claim.result !== undefined ? { result: claim.result } : {}),
    ...(claim.permissionRequests ? { permissionRequests: claim.permissionRequests } : {}),
  };
}

function workflowResult(where, role, record) {
  const file = roleFile(where, role);
  const empty = { record, role, sessionId: null, state: 'not-delivered' };
  const report = (receipt, state, reason) => ({ ...receipt, resultObservation: { state, reason } });
  try {
    managedOwner.assertNoCompetingRegistration(where, role, 'agy');
    if (!fs.existsSync(file)) return report(empty, 'unavailable', 'no-result-enabled-receipt');
    const recorded = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (recorded?.state !== 'managed' || recorded.role !== role || recorded.worktree !== where.worktree
        || store.canonicalRole(where.root, role) !== role || !verifyUniqueBinding(where, role)) {
      return report({ ...empty, state: 'unknown' }, 'unknown', 'ownership-unverified');
    }
    const { result, ...receipt } = deliveryReceipt(recorded, record);
    if (receipt.state === 'unknown') return report(receipt, 'unknown', 'invalid-delivery-claim');
    const claim = recorded.deliveries?.[record];
    if (claim?.expectResult !== true) return report(receipt, 'unavailable', 'no-result-enabled-receipt');
    if (receipt.state === 'pending') return report(receipt, 'unknown', 'submission-unknown');
    if (receipt.state === 'permission-blocked') return report(receipt, 'unavailable', 'permission-blocked');
    if (TURN_LIMIT_REASONS.has(claim.stopReason)) {
      const execution = {state: 'blocked', reason: 'resource-exhausted'};
      return report({ ...receipt, execution }, 'unavailable', 'turn-failed');
    }
    if (typeof result !== 'string' || !result.trim()) return report(receipt, 'unavailable', 'no-valid-final-result');
    return { ...receipt, resultObservation: { state: 'available', text: result } };
  } catch {
    return report({ ...empty, state: 'unknown' }, 'unknown', 'ownership-unverified');
  }
}

function recordedDelivery(where, role, recordId) {
  if (!role || !recordId) return null;
  const file = roleFile(where, role);
  if (!fs.existsSync(file)) return null;
  let recorded;
  try {
    recorded = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
  const claim = recorded?.deliveries?.[recordId];
  if (!claim) return null;
  return deliveryReceipt(recorded, recordId);
}

function collectTaskResult(where, record) {
  if (!record || record.kind !== 'todo' || !record.assignee) return Promise.resolve(null);
  const receipt = recordedDelivery(where, record.assignee, record.id);
  if (!receipt || receipt.state !== 'delivered' || typeof receipt.result !== 'string' || !receipt.result.trim()) {
    return Promise.resolve(null);
  }
  return Promise.resolve({
    text: receipt.result,
    role: receipt.role,
    sessionId: receipt.sessionId,
  });
}

function parseTaskResultEnvelope(text, recordId, identity) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return null;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;
  if (parsed[identity] !== recordId || typeof parsed.result !== 'string' || !parsed.result.trim()) return null;
  return parsed.result;
}

function listManagedRoles(where) {
  const dir = roleDir(where);
  if (!fs.existsSync(dir)) return [];
  const bindings = store.readRoles(where.root);
  const rows = fs.readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => {
      const role = name.slice(0, -5);
      const file = path.join(dir, name);
      let entry;
      try {
        entry = JSON.parse(fs.readFileSync(file, 'utf8'));
      } catch {
        return { role, state: 'invalid', error: 'unreadable-registration' };
      }
      const lock = readRoleLock(roleLockFile(where, role));
      const locked = Boolean(lock && !lock.empty && !pidIsGone(lock.pid));
      const row = {
        role,
        state: entry?.state || 'invalid',
        worktree: entry?.worktree || null,
        sessionId: entry?.sessionId || null,
        mode: entry?.mode || null,
        sandbox: entry?.sandbox === true,
        ...(entry?.model ? { model: entry.model } : {}),
        locked,
      };
      if (entry?.state !== 'managed' || entry.role !== role || !row.worktree || !row.sessionId) {
        return { ...row, error: entry?.state === 'starting' ? 'creation-pending' : 'invalid-registration' };
      }
      const matching = Object.entries(bindings).filter(([, value]) => value === role);
      if (matching.length !== 1 || path.resolve(matching[0][0]) !== path.resolve(row.worktree)) {
        return { ...row, error: 'binding-mismatch' };
      }
      return row;
    });
  return rows;
}

async function initializeAcp(client, controlTimeoutMs) {
  const init = await client.call('initialize', {
    protocolVersion: 1,
    clientCapabilities: {},
    clientInfo: { name: 'keel', version: require('../../package.json').version },
  }, controlTimeoutMs);
  return init?.agentInfo || { name: 'Antigravity ACP Server', version: 'unknown' };
}

async function applyPersistedConfig(client, sessionId, { mode, model }, controlTimeoutMs) {
  if (mode) {
    await client.call('session/set_config_option', {
      sessionId,
      configId: 'mode',
      value: mode,
    }, controlTimeoutMs);
  }
  if (model) {
    await client.call('session/set_config_option', {
      sessionId,
      configId: 'model',
      value: model,
    }, controlTimeoutMs);
  }
}

function parseArgs(rawArgs) {
  const args = [...rawArgs];
  const action = args.shift();
  if (!['list', 'status', 'start', 'deliver', 'result', 'handover', 'drain'].includes(action)) {
    throw Error(USAGE);
  }
  const options = {
    action,
    repo: process.cwd(),
    json: false,
    mode: null,
    model: null,
    role: null,
    record: null,
    text: null,
    note: null,
    timeout: null,
    expectResult: false,
  };
  while (args.length) {
    const flag = args.shift();
    if (action === 'list' && !['--repo', '--json'].includes(flag)) {
      throw Error('Usage: keel agy list [--repo path] [--json]');
    }
    if (flag === '--json') {
      options.json = true;
    } else if (flag === '--expect-result') {
      options.expectResult = true;
    } else if (['--repo', '--role', '--mode', '--model', '--record', '--text', '--note', '--timeout'].includes(flag)) {
      const value = args.shift();
      if (!value || value.startsWith('--')) throw Error(`${flag} needs a value`);
      options[flag.slice(2)] = value;
    } else {
      throw Error(`Unknown argument ${flag}`);
    }
  }
  if (options.expectResult && action !== 'deliver') {
    throw Error('--expect-result is only accepted by deliver');
  }
  if (options.mode !== null) {
    if (action !== 'start') throw Error('--mode is only accepted by start');
    if (!VALID_MODES.has(options.mode)) {
      throw Error(`Invalid --mode ${options.mode}; expected one of: default, accept-edits, auto, plan`);
    }
  }
  if (options.model !== null && action !== 'start') {
    throw Error('--model is only accepted by start');
  }
  if (options.timeout !== null) {
    const ms = Number(options.timeout);
    if (!Number.isInteger(ms) || ms < 50 || ms > 600000) {
      throw Error('timeout must be 50–600000 milliseconds');
    }
    options.timeout = ms;
  }
  return options;
}

function deliverRecord(worktree, role, record, prompt, {expectResult = false} = {}) {
  return new Promise((resolve) => {
    const promptTimeout = envMs('KEEL_AGY_PROMPT_TIMEOUT_MS', DEFAULT_PROMPT_TIMEOUT_MS);
    execFile(process.execPath, [
      path.resolve(__dirname, '../../bin/keel.js'), 'agy', 'deliver',
      '--repo', worktree, '--role', role, '--record', record, '--text', prompt, '--json',
      ...(expectResult ? ['--expect-result'] : []),
    ], { encoding: 'utf8', timeout: promptTimeout + 15000 }, (error, stdout, stderr) => {
      if (stdout && stdout.trim()) {
        try {
          const parsed = JSON.parse(stdout);
          if (error && !parsed.error) {
            parsed.error = stderr.trim() || `AGY delivery exited nonzero (${parsed.state || error.code || 'unknown'})`;
          }
          resolve(parsed);
          return;
        } catch {}
      }
      if (error) {
        resolve({ error: stderr.trim() || `AGY delivery subprocess failed (${error.code ?? error.signal ?? 'unknown status'})` });
        return;
      }
      resolve({ error: 'AGY delivery subprocess returned empty output' });
    });
  });
}

async function wakeManaged(where, onlyRole = null) {
  const dir = roleDir(where);
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir).filter((name) => name.endsWith('.json')).sort();
  const results = await Promise.all(files.map(async (name) => {
    let entry;
    try {
      entry = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
    } catch (error) {
      return [{ role: name, error: error.message }];
    }
    const role = name.slice(0, -5);
    if (onlyRole && onlyRole !== role) return [];
    if (entry.state !== 'managed' || entry.role !== role || !entry.sessionId) {
      return [{ role, error: 'managed AGY role identity or creation outcome unverified' }];
    }
    if (require('./chat/notice').parkOf(where, role)) return [];
    const bindings = store.readRoles(where.root);
    const matching = Object.entries(bindings).filter(([, boundRole]) => boundRole === role);
    if (matching.length !== 1 || path.resolve(matching[0][0]) !== path.resolve(entry.worktree)) {
      return [{ role, error: 'managed AGY worktree role binding mismatch' }];
    }

    const deliveries = [];
    for (const record of store.unread(where, role).filter((item) => store.wakes(item, role))) {
      const prompt = `${store.DATA_NOTICE}\nRun keel context before acting.\nAddressed record ${record.id} from ${record.from}:\n${record.text || record.body || ''}`;
      const res = await deliverRecord(entry.worktree, role, record.id, prompt);
      deliveries.push({ role, record: record.id, ...res });
      if (res.error || res.state === 'waiting' || res.state === 'delivered' || res.state === 'permission-blocked') break;
    }
    return deliveries;
  }));
  return results.flat();
}

async function run(rawArgs) {
  let client = null;
  let lock = null;
  let registrationLock = null;
  try {
    const options = parseArgs(rawArgs);
    const controlTimeoutMs = options.timeout || envMs('KEEL_AGY_CONTROL_TIMEOUT_MS', DEFAULT_CONTROL_TIMEOUT_MS);
    const promptTimeoutMs = options.timeout || envMs('KEEL_AGY_PROMPT_TIMEOUT_MS', DEFAULT_PROMPT_TIMEOUT_MS);
    const where = store.requireLocation(path.resolve(options.repo));

    if (options.action === 'result') {
      if (!options.role || !options.record) throw Error('result needs --role and --record');
      store.checkName(options.role, 'Role');
      const result = workflowResult(where, options.role, options.record);
      process.stdout.write((options.json ? JSON.stringify(result)
        : `AGY result ${result.record}: ${result.resultObservation.state}`
          + (result.resultObservation.text ? `\n${result.resultObservation.text}` : '')) + '\n');
      return 0;
    }

    if (options.action === 'list') {
      const roles = listManagedRoles(where);
      process.stdout.write(JSON.stringify({ roles }) + '\n');
      return 0;
    }

    if (options.action === 'drain') {
      if (options.role) store.checkName(options.role, 'Role');
      const deliveries = await wakeManaged(where, options.role);
      process.stdout.write(JSON.stringify({ deliveries }) + '\n');
      return deliveries.some((entry) => entry.error) ? 1 : 0;
    }

    let file = null;
    let recorded = null;
    if (options.role) {
      store.checkName(options.role, 'Role');
      if (options.action === 'start') {
        if (options.role === 'keel') throw Error('Role name keel is reserved');
        if (store.canonicalRole(where.root, options.role) !== options.role) {
          throw Error('Role was renamed; bind its current name before starting a managed AGY session');
        }
        if (!verifyUniqueBinding(where, options.role)) {
          throw Error(`Role ${options.role} must be uniquely bound to ${where.worktree} in roles.json before start`);
        }
        registrationLock = managedOwner.acquireRegistration(where, options.role, 'agy');
      } else if (options.action === 'deliver' || options.action === 'handover') {
        managedOwner.assertNoCompetingRegistration(where, options.role, 'agy');
      }
      file = roleFile(where, options.role);
      if (fs.existsSync(file)) recorded = JSON.parse(fs.readFileSync(file, 'utf8'));
    }

    if (options.action === 'status' && options.record) {
      if (!options.role || !recorded || recorded.role !== options.role) {
        throw Error('delivery receipt needs an owned --role');
      }
      const receipt = deliveryReceipt(recorded, options.record);
      process.stdout.write((options.json
        ? JSON.stringify(receipt)
        : `AGY delivery ${receipt.record}: ${receipt.state}${receipt.sessionId ? ` (session ${receipt.sessionId})` : ''}`) + '\n');
      return 0;
    }

    if (options.action === 'start') {
      if (!options.role) throw Error('start needs --role');
      if (recorded) {
        throw Error(`managed AGY role ${options.role} already exists (state: ${recorded.state}); no new session started`);
      }
      const mode = options.mode || 'default';
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const fd = fs.openSync(file, 'wx');
      fs.writeFileSync(fd, JSON.stringify({
        state: 'starting',
        role: options.role,
        worktree: where.worktree,
        mode,
        sandbox: true,
        model: options.model || null,
      }, null, 2));
      fs.closeSync(fd);

      client = connectAcp({ controlTimeoutMs });
      const host = await initializeAcp(client, controlTimeoutMs);
      const created = await client.call('session/new', { cwd: where.worktree, mcpServers: [] }, controlTimeoutMs);
      const sessionId = created?.sessionId;
      if (!sessionId) throw Error('AGY ACP session/new returned no sessionId; starting reservation retained');
      if (mode !== 'default' || options.model) {
        await applyPersistedConfig(client, sessionId, { mode: mode !== 'default' ? mode : null, model: options.model }, controlTimeoutMs);
      }
      try { await client.call('session/close', { sessionId }, controlTimeoutMs); } catch {}
      await client.close();
      client = null;

      const entry = {
        state: 'managed',
        role: options.role,
        worktree: where.worktree,
        sessionId,
        mode,
        sandbox: true,
        model: options.model || null,
        deliveries: {},
        history: [],
        note: null,
      };
      store.writeJsonAtomic(where, file, entry);
      const out = { ...entry, host };
      process.stdout.write((options.json ? JSON.stringify(out) : `AGY managed role ${entry.role}: ${entry.sessionId} (${entry.mode})`) + '\n');
      return 0;
    }

    if (options.action === 'status') {
      client = connectAcp({ controlTimeoutMs });
      const host = await initializeAcp(client, controlTimeoutMs);
      const listed = await client.call('session/list', {}, controlTimeoutMs);
      await client.close();
      client = null;
      const sessions = Array.isArray(listed?.sessions) ? listed.sessions : [];
      const roles = listManagedRoles(where)
        .filter((r) => !options.role || r.role === options.role)
        .map((r) => {
          const found = sessions.find((s) => s.sessionId === r.sessionId) || null;
          const cwdMatch = found ? path.resolve(found.cwd) === path.resolve(r.worktree || '') : null;
          return { ...r, listed: Boolean(found), hostCwd: found ? found.cwd : null, cwdMatch };
        });
      const out = { host, roles };
      process.stdout.write((options.json ? JSON.stringify(out) : `AGY ACP host ${host.name} ${host.version}: ${roles.length} managed role(s)`) + '\n');
      return 0;
    }

    if (options.action === 'deliver' || options.action === 'handover') {
      if (!options.role) throw Error(`${options.action} needs --role`);
      if (!recorded || recorded.state !== 'managed' || recorded.role !== options.role) {
        throw Error('managed AGY role not found or creation outcome unknown');
      }
      if (path.resolve(recorded.worktree) !== path.resolve(where.worktree) || !verifyUniqueBinding(where, options.role)) {
        throw Error('managed AGY role worktree binding mismatch');
      }
      if (options.action === 'deliver') {
        if (!options.record || !options.text) throw Error('deliver needs --record and --text');
        const existing = deliveryReceipt(recorded, options.record);
        if (existing.state === 'delivered') {
          if (options.expectResult && recorded.deliveries[options.record].expectResult !== true) {
            throw Error('attempt was already delivered without a workflow result');
          }
          const out = { state: 'already-delivered', role: recorded.role, sessionId: existing.sessionId, record: options.record, ...(existing.result !== undefined ? { result: existing.result } : {}) };
          process.stdout.write((options.json ? JSON.stringify(out) : `AGY delivery ${options.record}: already-delivered`) + '\n');
          return 0;
        }
        if (['pending', 'permission-blocked', 'unknown'].includes(existing.state)) {
          throw Error(`delivery claim ${options.record} is ${existing.state}; refusing automatic replay`);
        }
      } else if (!options.note) {
        throw Error('handover needs --note');
      }

      lock = acquireRoleLock(where, options.role, options.action);
      if (!lock) {
        const out = { state: 'waiting', role: recorded.role, sessionId: recorded.sessionId };
        process.stdout.write((options.json ? JSON.stringify(out) : `AGY role ${recorded.role}: waiting`) + '\n');
        return 0;
      }
      // Re-read authoritative state under lock.
      recorded = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (recorded.state !== 'managed' || recorded.role !== options.role || path.resolve(recorded.worktree) !== path.resolve(where.worktree)) {
        throw Error('managed AGY role identity changed before operation lock');
      }

      if (options.action === 'deliver') {
        const underLock = deliveryReceipt(recorded, options.record);
        if (underLock.state === 'delivered') {
          if (options.expectResult && recorded.deliveries[options.record].expectResult !== true) {
            throw Error('attempt was already delivered without a workflow result');
          }
          const out = { state: 'already-delivered', role: recorded.role, sessionId: underLock.sessionId, record: options.record, ...(underLock.result !== undefined ? { result: underLock.result } : {}) };
          process.stdout.write((options.json ? JSON.stringify(out) : `AGY delivery ${options.record}: already-delivered`) + '\n');
          return 0;
        }
        if (['pending', 'permission-blocked', 'unknown'].includes(underLock.state)) {
          throw Error(`delivery claim ${options.record} is ${underLock.state}; refusing automatic replay`);
        }

        if (options.expectResult) {
          if (/[\\/]/.test(options.record)) throw Error('--expect-result needs an attempt ID without path separators');
          if (store.findRecord(where, options.record)) throw Error('workflow result attempt ID belongs to an existing chat record');
        }

        client = connectAcp({ controlTimeoutMs });
        await initializeAcp(client, controlTimeoutMs);
        const listed = await client.call('session/list', {}, controlTimeoutMs);
        const sessions = Array.isArray(listed?.sessions) ? listed.sessions : [];
        const matched = sessions.find((s) => s.sessionId === recorded.sessionId);
        if (matched && path.resolve(matched.cwd) !== path.resolve(recorded.worktree)) {
          throw Error(`AGY session cwd mismatch (${matched.cwd} !== ${recorded.worktree}); delivery refused before resume`);
        }

        const claim = {
          record: options.record,
          state: 'pending',
          sessionId: recorded.sessionId,
          ...(options.expectResult ? { expectResult: true } : {}),
        };
        const deliveries = { ...recorded.deliveries, [options.record]: claim };
        recorded.deliveries = deliveries;
        store.writeJsonAtomic(where, file, recorded);

        await client.call('session/resume', {
          sessionId: recorded.sessionId,
          cwd: recorded.worktree,
          mcpServers: [],
        }, controlTimeoutMs);
        await applyPersistedConfig(client, recorded.sessionId, { mode: recorded.mode, model: recorded.model }, controlTimeoutMs);

        let prompt = options.text;
        const resultIdentity = options.expectResult ? 'attemptId'
          : require('./managed-task-result').currentTodo(where, recorded, options.record) ? 'taskId' : null;
        if (resultIdentity) {
          const legacyHint = resultIdentity === 'taskId' ? ' without writing the mailbox' : '';
          prompt += `\nTo return a result${legacyHint}, use this JSON object as your entire final answer, replacing the placeholder with your report: `
            + JSON.stringify({ [resultIdentity]: options.record, result: '<report>' });
        }
        if (recorded.note) {
          prompt = `Handover note (context only):\n${recorded.note}\n\n${prompt}`;
        }

        client.resetTurnCapture(recorded.sessionId);
        const promptRes = await client.call('session/prompt', {
          sessionId: recorded.sessionId,
          prompt: [{ type: 'text', text: prompt }],
        }, promptTimeoutMs);
        const captured = client.turnCapture();
        try { await client.call('session/close', { sessionId: recorded.sessionId }, controlTimeoutMs); } catch {}
        await client.close();
        client = null;

        if (captured.permissionRequests.length > 0) {
          deliveries[options.record] = {
            ...claim,
            state: 'permission-blocked',
            permissionRequests: captured.permissionRequests,
          };
          recorded.deliveries = deliveries;
          store.writeJsonAtomic(where, file, recorded);
          const out = {
            state: 'permission-blocked',
            role: recorded.role,
            sessionId: recorded.sessionId,
            record: options.record,
            permissionRequests: captured.permissionRequests,
          };
          process.stdout.write((options.json ? JSON.stringify(out) : `AGY delivery ${options.record}: permission-blocked`) + '\n');
          return 1;
        }

        const stopReason = promptRes?.stopReason;
        const limited = options.expectResult && TURN_LIMIT_REASONS.has(stopReason);
        if (stopReason !== 'end_turn' && !limited) {
          throw Error(`AGY ACP prompt did not complete with end_turn (got ${stopReason || 'unknown'}); pending claim retained`);
        }

        const parsedResult = resultIdentity && !limited
          ? parseTaskResultEnvelope(captured.text, options.record, resultIdentity)
          : null;
        deliveries[options.record] = {
          ...claim,
          state: 'delivered',
          ...(limited ? { stopReason } : {}),
          ...(parsedResult !== null ? { result: parsedResult } : {}),
        };
        recorded.deliveries = deliveries;
        if (recorded.note && !limited) recorded.note = null;
        store.writeJsonAtomic(where, file, recorded);

        const out = {
          state: 'delivered',
          role: recorded.role,
          sessionId: recorded.sessionId,
          record: options.record,
          ...(parsedResult !== null ? { result: parsedResult } : {}),
        };
        process.stdout.write((options.json ? JSON.stringify(out) : `AGY delivery ${options.record}: delivered (${recorded.sessionId})`) + '\n');
        return 0;
      }

      // action === 'handover'
      if (recorded.handover) {
        throw Error('handover outcome unknown; no successor started');
      }
      recorded.handover = { state: 'pending', note: options.note };
      store.writeJsonAtomic(where, file, recorded);

      client = connectAcp({ controlTimeoutMs });
      await initializeAcp(client, controlTimeoutMs);
      const created = await client.call('session/new', { cwd: recorded.worktree, mcpServers: [] }, controlTimeoutMs);
      const nextSessionId = created?.sessionId;
      if (!nextSessionId) throw Error('AGY ACP session/new returned no successor sessionId; handover retained');
      await applyPersistedConfig(client, nextSessionId, { mode: recorded.mode, model: recorded.model }, controlTimeoutMs);
      try { await client.call('session/close', { sessionId: nextSessionId }, controlTimeoutMs); } catch {}
      await client.close();
      client = null;

      const previousSessionId = recorded.sessionId;
      const history = [...(recorded.history || []), { sessionId: previousSessionId, note: options.note }];
      delete recorded.handover;
      recorded.sessionId = nextSessionId;
      recorded.history = history;
      recorded.note = options.note;
      store.writeJsonAtomic(where, file, recorded);

      const out = {
        state: 'handed-over',
        role: recorded.role,
        sessionId: nextSessionId,
        previousSessionId,
        note: options.note,
      };
      process.stdout.write((options.json ? JSON.stringify(out) : `AGY role ${recorded.role}: handed-over to ${nextSessionId}`) + '\n');
      return 0;
    }

    throw Error(USAGE);
  } catch (error) {
    process.stderr.write(`keel agy: ${error.message}\n`);
    return 1;
  } finally {
    if (client) {
      try { await client.close(); } catch {}
    }
    releaseRoleLock(lock);
    if (registrationLock) fs.rmSync(registrationLock, { force: true });
  }
}

module.exports = {
  run,
  wakeManaged,
  listManagedRoles,
  recordedDelivery,
  collectTaskResult,
  workflowResult,
  deliverRecord,
  connectAcp,
  VALID_MODES,
};
