'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {setTimeout: delay} = require('node:timers/promises');
const store = require('./role-state');
const managedOwner = require('./managed-role-owner');
const upgradeActions = ['inspect-upgrade', 'upgrade', 'rollback-upgrade'];
const actions = ['inspect-registration', 'register', 'inspect-migration', 'migrate', 'migration-status', ...upgradeActions];
const {migrationPending} = require('./managed-task-result');
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const digest = value => crypto.createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(canonical(value))).digest('hex');
const same = (a, b) => digest(a) === digest(b);
function policyOf(reply) {
  if (!reply.sandbox?.type || !reply.approvalPolicy || !['user', 'auto_review'].includes(reply.approvalsReviewer)) throw Error('native effective policy unavailable');
  const result = {};
  for (const key of ['approvalPolicy', 'approvalsReviewer', 'sandbox', 'runtimeWorkspaceRoots', 'activePermissionProfile']) {
    if (key === 'activePermissionProfile') {
      const profile = reply[key];
      const builtin = {readOnly: ':read-only', workspaceWrite: ':workspace-write'}[reply.sandbox.type];
      // Native cold resume may attach built-in provenance to an unchanged
      // legacy policy. Custom profiles and every effective field stay exact.
      if (profile == null || (builtin && profile.id === builtin && profile.extends == null)) continue;
    }
    if (reply[key] !== undefined) result[key] = reply[key];
  }
  return result;
}
function policyFor(record) {
  return record?.nativePolicy || record?.endpointMigrations?.at(-1)?.nativePolicy ||
    record?.workflowUpgrades?.at(-1)?.nativePolicy;
}
function verifyPolicy(reply, expected) {
  if (!same(policyOf(reply), expected)) throw Error('native effective policy mismatch; no policy override attempted');
}
function verifyThread(thread, plan) {
  if (!thread || thread.id !== plan.thread || thread.cwd !== plan.worktree) throw Error('original thread identity or worktree mismatch');
  if (!['idle', 'active', 'notLoaded'].includes(thread.status?.type)) throw Error('original native thread state is unverified');
}
function acquire(file, locks) {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  const fd = fs.openSync(file, 'wx'); fs.closeSync(fd); locks.push(file);
}
function binding(where, role) {
  store.requireExclusive(where);
  store.checkName(role, 'Role');
  if (role === 'keel') throw Error('Role name keel is reserved');
  if (store.canonicalRole(where.root, role) !== role) throw Error('Role was renamed; use its current canonical name');
  const roles = JSON.parse(fs.readFileSync(path.join(where.root, 'roles.json'), 'utf8'));
  if (roles[where.worktree] !== role) throw Error('worktree must already be bound to this exact role');
  if (Object.entries(roles).some(([worktree, name]) => name === role && worktree !== where.worktree)) throw Error('role is bound to another worktree');
}
function unique(where, role, thread, registering) {
  const directory = path.join(where.root, 'codex-roles');
  if (!fs.existsSync(directory)) return;
  for (const name of fs.readdirSync(directory).filter(name => name.endsWith('.json'))) {
    const value = JSON.parse(fs.readFileSync(path.join(directory, name), 'utf8'));
    if (name === role + '.json') {
      if (registering) throw Error('managed role already exists or creation outcome unknown');
      continue;
    }
    if (value.thread === thread || value.handover?.thread === thread || value.history?.some(item => item.thread === thread)) throw Error('original thread already belongs to another managed role');
  }
}
function loadPlan(file) {
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  const {id, ...body} = plan;
  if (plan.schema !== 'keel-codex-onboarding/v1' || !id || digest(body) !== id) throw Error('invalid or tampered onboarding plan');
  return plan;
}
function savePlan(body) { return {...body, id: digest(body)}; }
async function history(client, thread) {
  const turns = [], seen = new Set(); let cursor;
  do {
    const reply = await client.call('thread/turns/list', {threadId: thread, sortDirection: 'asc', itemsView: 'full', limit: 50, ...(cursor ? {cursor} : {})});
    if (!Array.isArray(reply.data)) throw Error('native full history unavailable');
    turns.push(...reply.data);
    cursor = reply.nextCursor;
    if (cursor && (typeof cursor !== 'string' || seen.has(cursor))) throw Error('native history cursor did not advance');
    if (cursor) seen.add(cursor);
  } while (cursor);
  return turns;
}
async function run(args, {connect, workflowHost}) {
  const clients = [], locks = [];
  try {
    const action = args.shift(), options = {};
    while (args.length) {
      const flag = args.shift();
      if (flag === '--json') continue;
      if (flag === '--reconcile') {options.reconcile = true; continue;}
      if (!['--repo', '--role', '--thread', '--socket', '--authority', '--plan', '--timeout', '--to-socket'].includes(flag)) throw Error(`Unknown argument ${flag}`);
      const value = args.shift();
      if (!value || value.startsWith('--')) throw Error(`${flag} needs a value`);
      if (options[flag.slice(2)] !== undefined && flag !== '--timeout') throw Error(`duplicate ${flag}`);
      options[flag.slice(2)] = value;
    }
    const timeout = Number(options.timeout ?? 15000);
    if (!Number.isInteger(timeout) || timeout < 50 || timeout > 60000) throw Error('timeout must be 50–60000 milliseconds');
    if (['inspect-migration', 'migrate', 'migration-status'].includes(action)) return await migration(action, options, {connect, timeout, clients, locks});
    if (options.reconcile || options['to-socket']) throw Error('migration-only option used for registration');
    if (upgradeActions.includes(action)) {
      return await upgrade(action, options, {connect, timeout, clients, locks, workflowHost});
    }
    let plan, where;
    const applying = action === 'register';
    if (applying) {
      if (!options.plan) throw Error('register needs --plan');
      if (['repo','role','thread','socket','authority'].some(key => options[key])) throw Error('apply takes the exact plan; tuple overrides are not accepted');
      plan = loadPlan(options.plan);
      if (plan.action !== 'registration') throw Error('plan action mismatch');
      where = store.requireLocation(plan.worktree);
      if (where.root !== plan.root || where.worktree !== plan.worktree) throw Error('plan repository identity mismatch');
    } else {
      if (options.plan || ['repo','role','thread','socket','authority'].some(key => !options[key])) throw Error('inspect-registration needs explicit --repo --role --thread --socket --authority');
      if (!path.isAbsolute(options.socket)) throw Error('native socket must be an absolute path');
      where = store.requireLocation(path.resolve(options.repo));
      plan = {schema: 'keel-codex-onboarding/v1', action: 'registration', root: where.root, worktree: where.worktree, role: options.role, thread: options.thread, socket: options.socket, authority: options.authority};
    }
    binding(where, plan.role);
    if (applying) locks.push(managedOwner.acquireRegistration(where, plan.role, 'codex'));
    else managedOwner.assertNoCompetingRegistration(where, plan.role, 'codex');
    acquire(path.join(where.root, 'codex-roles', '.registration.lock'), locks);
    unique(where, plan.role, plan.thread, true);
    const file = path.join(where.root, 'codex-roles', plan.role + '.json');
    acquire(file + '.lock', locks);
    const client = await connect(plan.socket, timeout); clients.push(client);
    const host = await client.call('initialize', {clientInfo: {name: 'keel-onboarding', version: '1'}, capabilities: {experimentalApi: true}});
    if (!host?.userAgent) throw Error('Codex host returned no initialization identity');
    client.notify('initialized');
    const before = (await client.call('thread/read', {threadId: plan.thread, includeTurns: false})).thread;
    verifyThread(before, plan);
    // Rejoin the exact native context. No settings, cwd or permission overrides.
    const native = await client.call('thread/resume', {threadId: plan.thread});
    verifyThread(native.thread, plan);
    if (!['idle', 'active'].includes(native.thread.status.type)) throw Error('original thread is not loaded after native rejoin');
    const policy = policyOf(native);
    if (applying) verifyPolicy(native, plan.nativePolicy);
    const turns = await history(client, plan.thread);
    if (!applying) {
      const prepared = savePlan({...plan, nativePolicy: policy, historyDigest: digest(turns), historyCount: turns.length});
      process.stdout.write(JSON.stringify(prepared) + '\n');
    } else {
      binding(where, plan.role); unique(where, plan.role, plan.thread, true);
      const entry = {state: 'managed', role: plan.role, thread: plan.thread, worktree: plan.worktree, socket: plan.socket, nativePolicy: policy, registration: {plan: plan.id, authority: plan.authority, historyDigest: plan.historyDigest, historyCount: plan.historyCount}};
      // Hard link is atomic no-overwrite; a failed/competing write cannot turn
      // a partial file into a managed record. Existing worktree binding stays.
      const temporary = file + '.' + crypto.randomBytes(8).toString('hex') + '.tmp';
      try {fs.writeFileSync(temporary, JSON.stringify(entry, null, 2) + '\n', {flag: 'wx', mode: 0o600}); fs.linkSync(temporary, file);}
      finally {fs.rmSync(temporary, {force: true});}
      process.stdout.write(JSON.stringify({state: 'registered', role: plan.role, thread: plan.thread, socket: plan.socket, plan: plan.id}) + '\n');
    }
    return 0;
  } catch (error) {process.stderr.write(`keel codex: ${error.message}\n`); return 1;}
  finally {clients.forEach(client => client.close()); locks.reverse().forEach(file => fs.rmSync(file, {force: true}));}
}

async function openHost(socket, {connect, timeout, clients}) {
  const client = await connect(socket, timeout); clients.push(client);
  const host = await client.call('initialize', {clientInfo: {name: 'keel-onboarding', version: '1'}, capabilities: {experimentalApi: true}});
  if (!host?.userAgent) throw Error('Codex host returned no initialization identity');
  client.notify('initialized'); return client;
}
async function quiescent(client, plan, thread, turns) {
  if (thread.status.type !== 'idle' || turns.some(turn => turn.status === 'inProgress')) throw Error('source has active work; no handoff attempted');
  const [queue, goal, terminals] = await Promise.all([
    client.call('thread/queue/list', {threadId: plan.thread}),
    client.call('thread/goal/get', {threadId: plan.thread}),
    client.call('thread/backgroundTerminals/list', {threadId: plan.thread}),
  ]);
  if (!Array.isArray(queue.data) || queue.data.length || queue.nextCursor) throw Error('source queue is not verified empty; input retained');
  if (!Object.hasOwn(goal, 'goal') || goal.goal !== null) throw Error('source Goal is not verified absent; Goal retained');
  if (!Array.isArray(terminals.data) || terminals.data.length || terminals.nextCursor) throw Error('source background tools are not verified absent; tools retained');
}
async function inspectSource(client, plan, recorded) {
  const before = (await client.call('thread/read', {threadId: plan.thread, includeTurns: false})).thread;
  verifyThread(before, plan);
  if (before.status.type === 'active') throw Error('source has active work; no handoff attempted');
  const native = await client.call('thread/resume', {threadId: plan.thread, excludeTurns: true});
  verifyThread(native.thread, plan);
  const nativePolicy = policyOf(native);
  if (policyFor(recorded)) verifyPolicy(native, policyFor(recorded));
  else {
    if (nativePolicy.approvalPolicy !== 'on-request' || nativePolicy.sandbox.type !== 'workspaceWrite') throw Error('legacy managed role policy mismatch; no handoff attempted');
    if (recorded.approvalsReviewer && nativePolicy.approvalsReviewer !== recorded.approvalsReviewer) throw Error('legacy managed role reviewer mismatch; no handoff attempted');
  }
  const turns = await history(client, plan.thread);
  await quiescent(client, plan, native.thread, turns);
  return {nativePolicy, historyDigest: digest(turns), historyCount: turns.length};
}
function matchesHistory(turns, snapshot, allowLaterTurns = false) {
  const {historyCount, historyDigest} = snapshot;
  if (!allowLaterTurns) return turns.length === historyCount && digest(turns) === historyDigest;
  return turns.length >= historyCount && digest(turns.slice(0, historyCount)) === historyDigest;
}
async function waitForSourceUnload(source, plan, rpcTimeout, waitTimeout) {
  const deadline = performance.now() + waitTimeout;
  let remaining = waitTimeout;
  while (remaining > 0) {
    const {thread} = await source.call('thread/read', {threadId: plan.thread, includeTurns: false}, Math.min(rpcTimeout, Math.ceil(remaining)));
    verifyThread(thread, plan);
    if (thread.status.type === 'active') throw Error('source became active while waiting for unload');
    remaining = deadline - performance.now();
    if (remaining <= 0) break;
    if (thread.status.type === 'notLoaded') return;
    await delay(Math.min(250, Math.ceil(remaining)));
    remaining = deadline - performance.now();
  }
  throw Error('source unload timed out before target acquisition');
}
// A migration is an endpoint change, never an implicit E1 approval. Retain
// the audit chain even when a role returns to a previously used socket.
function upgradeId(where, role, hostVersion) {
  const plan = role.workflowUpgrades?.at(-1);
  if (!plan) return null;
  const {id, ...body} = plan;
  if (id !== digest(body) || plan.schema !== 'keel-codex-onboarding/v1' ||
      plan.action !== 'upgrade' || plan.hostVersion !== hostVersion ||
      plan.root !== where.root || plan.role !== role.role || plan.worktree !== role.worktree ||
      plan.thread !== role.thread || plan.socket !== role.socket ||
      plan.migrationsDigest !== digest(role.endpointMigrations ?? []) ||
      !same(plan.nativePolicy, policyFor(role))) return null;
  return id;
}

async function upgrade(action, options, {connect, timeout, clients, locks, workflowHost}) {
  const inspecting = action === 'inspect-upgrade';
  const rollback = action === 'rollback-upgrade';
  const tuple = ['repo', 'role', 'thread', 'socket', 'authority'];
  let plan;
  if (inspecting) {
    if (options.plan || tuple.some(key => !options[key]?.trim())) {
      throw Error('inspect-upgrade needs explicit --repo --role --thread --socket --authority');
    }
    const where = store.requireLocation(path.resolve(options.repo));
    plan = {schema: 'keel-codex-onboarding/v1', action: 'upgrade', root: where.root,
      worktree: where.worktree, role: options.role, thread: options.thread,
      socket: options.socket, authority: options.authority};
  } else {
    if (!options.plan || tuple.some(key => options[key])) throw Error(action + ' takes only --plan');
    plan = loadPlan(options.plan);
    if (plan.action !== 'upgrade' || !plan.authority?.trim()) throw Error('invalid upgrade plan');
  }
  const where = store.requireLocation(plan.worktree);
  if (where.root !== plan.root || where.worktree !== plan.worktree || !path.isAbsolute(plan.socket)) {
    throw Error('upgrade repository or socket mismatch');
  }
  binding(where, plan.role);
  locks.push(managedOwner.acquireRegistration(where, plan.role, 'codex'));
  const directory = path.join(where.root, 'codex-roles');
  const file = path.join(directory, plan.role + '.json');
  acquire(path.join(directory, '.registration.lock'), locks);
  acquire(file + '.lock', locks);
  const bytes = fs.readFileSync(file);
  const recorded = JSON.parse(bytes);
  function verifyOwner() {
    binding(where, plan.role);
    unique(where, plan.role, plan.thread, false);
    managedOwner.assertNoCompetingRegistration(where, plan.role, 'codex');
    if (recorded.state !== 'managed' || recorded.role !== plan.role ||
        recorded.worktree !== plan.worktree || recorded.thread !== plan.thread ||
        recorded.socket !== plan.socket || recorded.handover || recorded.generationChange || migrationPending(where, plan.role) ||
        !fs.readFileSync(file).equals(bytes)) {
      throw Error('upgrade ownership or registry changed, incomplete or pending');
    }
  }
  verifyOwner();
  const {endpointMigrations: migrations = [], workflowUpgrades: upgrades = []} = recorded;
  if (!Array.isArray(migrations) || !Array.isArray(upgrades) ||
      (recorded.workflowUpgrades !== undefined && !upgrades.length) ||
      (migrations.length && (migrations.at(-1)?.toSocket !== plan.socket || !migrations.at(-1)?.nativePolicy))) {
    throw Error('unverified endpoint generation');
  }
  const version = workflowHost.version;
  const current = upgradeId(where, recorded, version);
  const report = state => {
    process.stdout.write(JSON.stringify({state, role: plan.role, thread: plan.thread,
      socket: plan.socket, plan: plan.id}) + '\n');
    return 0;
  };
  if (!inspecting && !rollback && current === plan.id) return report('already-upgraded');
  const prior = {...recorded};
  if (rollback) {
    if (current !== plan.id) throw Error('rollback requires the active upgrade plan');
    if (upgrades.length === 1) delete prior.workflowUpgrades;
    else prior.workflowUpgrades = upgrades.slice(0, -1);
  } else if (current || (recorded.registration && !migrations.length)) {
    throw Error('workflow registration already exists');
  }
  const registryDigest = digest(prior);
  const migrationsDigest = digest(migrations);
  if (!inspecting && (plan.registryDigest !== registryDigest || plan.hostVersion !== version ||
      plan.migrationsDigest !== migrationsDigest)) throw Error('registry changed since upgrade inspection');

  const client = await connect(plan.socket, timeout);
  clients.push(client);
  if (await workflowHost.identify(client) !== version) throw Error('workflow requires Codex ' + version);
  const snapshot = await inspectSource(client, plan, recorded);
  const final = (await client.call('thread/read', {threadId: plan.thread, includeTurns: false})).thread;
  verifyThread(final, plan);
  if (final.status.type !== 'idle') throw Error('thread no longer idle');
  if (!matchesHistory(await history(client, plan.thread), snapshot)) {
    throw Error('thread history changed during upgrade');
  }
  verifyOwner();
  if (inspecting) {
    const approved = savePlan({...plan, registryDigest, migrationsDigest, hostVersion: version, ...snapshot});
    process.stdout.write(JSON.stringify(approved) + '\n');
    return 0;
  }
  if (!same(snapshot.nativePolicy, plan.nativePolicy) ||
      snapshot.historyCount !== plan.historyCount || snapshot.historyDigest !== plan.historyDigest) {
    throw Error('original policy or history changed since upgrade inspection');
  }
  const next = rollback ? prior : {...recorded, workflowUpgrades: [...upgrades, plan]};
  store.writeJsonAtomic(where, file, next);
  return report(rollback ? 'rolled-back' : 'upgraded');
}

async function migration(action, options, context) {
  const {clients, locks} = context;
  const applying = action !== 'inspect-migration';
  let where, plan;
  if (applying) {
    if (!options.plan) throw Error(`${action} needs --plan`);
    if (['repo', 'role', 'thread', 'socket', 'authority', 'to-socket'].some(key => options[key])) throw Error('apply takes the exact plan; tuple overrides are not accepted');
    if (options.reconcile && action !== 'migrate') throw Error('--reconcile is only accepted by migrate');
    plan = loadPlan(options.plan);
    if (plan.action !== 'migration') throw Error('plan action mismatch');
    where = store.requireLocation(plan.worktree);
    if (where.root !== plan.root || where.worktree !== plan.worktree) throw Error('plan repository identity mismatch');
  } else {
    if (options.plan || options.reconcile || options.thread || options.socket || ['repo', 'role', 'to-socket', 'authority'].some(key => !options[key])) throw Error('inspect-migration needs explicit --repo --role --to-socket --authority');
    if (!path.isAbsolute(options['to-socket'])) throw Error('native target socket must be an absolute path');
    where = store.requireLocation(path.resolve(options.repo));
    plan = {schema: 'keel-codex-onboarding/v1', action: 'migration', root: where.root, worktree: where.worktree, role: options.role, toSocket: options['to-socket'], authority: options.authority};
  }
  binding(where, plan.role);
  const file = path.join(where.root, 'codex-roles', plan.role + '.json');
  const journalFile = applying ? path.join(where.root, 'codex-transitions', plan.id + '.json') : null;
  if (action === 'migration-status') {
    const journal = fs.existsSync(journalFile) ? JSON.parse(fs.readFileSync(journalFile, 'utf8')) : null;
    const registry = JSON.parse(fs.readFileSync(file, 'utf8'));
    const observed = {};
    for (const [name, socket] of [['source', plan.fromSocket], ['target', plan.toSocket]]) {
      try {
        const client = await openHost(socket, context);
        const thread = (await client.call('thread/read', {threadId: plan.thread, includeTurns: false})).thread;
        verifyThread(thread, plan); observed[name] = {state: thread.status.type};
      } catch (error) {observed[name] = {error: error.message};}
    }
    process.stdout.write(JSON.stringify({state: journal?.state || 'not-started', phase: journal?.phase || null, registrySocket: registry.socket, registryMatchesSourceSnapshot: digest(fs.readFileSync(file)) === plan.registryDigest, observed}) + '\n');
    return 0;
  }
  managedOwner.assertNoCompetingRegistration(where, plan.role, 'codex');
  acquire(path.join(where.root, 'codex-roles', '.registration.lock'), locks);
  acquire(file + '.lock', locks);
  binding(where, plan.role);
  const bytes = fs.readFileSync(file), recorded = JSON.parse(bytes);
  if (recorded.generationChange || recorded.state !== 'managed' || recorded.role !== plan.role || recorded.worktree !== where.worktree || !recorded.thread || !recorded.socket) throw Error('managed role identity or creation outcome unverified');
  if (!applying) {
    plan.thread = recorded.thread; plan.fromSocket = recorded.socket; plan.registryDigest = digest(bytes);
    if (plan.toSocket === plan.fromSocket) throw Error('migration target is already the recorded endpoint');
  }
  unique(where, plan.role, plan.thread, false);
  let journal = applying && fs.existsSync(journalFile) ? JSON.parse(fs.readFileSync(journalFile, 'utf8')) : null;
  if (journal?.state === 'committed') {
    if (recorded.socket !== plan.toSocket || recorded.thread !== plan.thread || !recorded.endpointMigrations?.some(entry => entry.plan === plan.id)) throw Error('committed migration no longer matches registry');
    process.stdout.write(JSON.stringify({state: 'already-migrated', thread: plan.thread, plan: plan.id}) + '\n'); return 0;
  }
  const audit = {plan: plan.id, authority: plan.authority, fromSocket: plan.fromSocket, toSocket: plan.toSocket, nativePolicy: plan.nativePolicy, historyDigest: plan.historyDigest, historyCount: plan.historyCount};
  const nextRegistry = original => ({...original, socket: plan.toSocket, endpointMigrations: [...(original.endpointMigrations || []), audit]});
  const registryAlreadyApplied = Boolean(options.reconcile && journal?.originalRegistry && digest(journal.originalRegistry) === plan.registryDigest && same(recorded, nextRegistry(JSON.parse(journal.originalRegistry))));
  const expectedDigest = registryAlreadyApplied ? digest(bytes) : plan.registryDigest;
  const unchanged = () => {
    binding(where, plan.role);
    if (digest(fs.readFileSync(file)) !== expectedDigest) throw Error('managed role registry changed since inspection; original snapshot not overwritten');
  };
  unchanged();
  if ((!registryAlreadyApplied && recorded.socket !== plan.fromSocket) || recorded.thread !== plan.thread) throw Error('migration source identity mismatch');
  if (journal && !options.reconcile) throw Error('migration outcome unknown; inspect migration-status and explicitly reconcile, no automatic retry');
  if (options.reconcile && !journal) throw Error('no transition exists to reconcile');
  const source = await openHost(plan.fromSocket, context);
  let target;
  if (!options.reconcile) {
    const snapshot = await inspectSource(source, plan, recorded);
    if (applying && (!same(snapshot.nativePolicy, plan.nativePolicy) || snapshot.historyDigest !== plan.historyDigest || snapshot.historyCount !== plan.historyCount)) throw Error('native source policy or history changed since inspection');
    target = await openHost(plan.toSocket, context);
    const targetThread = (await target.call('thread/read', {threadId: plan.thread, includeTurns: false})).thread;
    verifyThread(targetThread, plan);
    if (!matchesHistory(await history(target, plan.thread), snapshot)) throw Error('target original persistent history mismatch before source release');
    if (!applying) {
      process.stdout.write(JSON.stringify(savePlan({...plan, ...snapshot})) + '\n'); return 0;
    }
    const current = (await source.call('thread/read', {threadId: plan.thread, includeTurns: false})).thread;
    verifyThread(current, plan);
    const latest = await history(source, plan.thread);
    await quiescent(source, plan, current, latest);
    if (!matchesHistory(latest, plan)) throw Error('native source history changed before release');
    unchanged();
    journal = {schema: 'keel-codex-migration/v1', state: 'pending', phase: 'intent', plan, originalRegistry: bytes.toString('utf8')};
    store.writeJsonAtomic(where, journalFile, journal);
  }
  try {
    if (!options.reconcile) {
      // Only release our own source subscription, never cancel a tool/turn or
      // remove another frontend's subscription. Native writer refusal rules.
      journal.phase = 'releasing'; store.writeJsonAtomic(where, journalFile, journal);
      const released = await source.call('thread/unsubscribe', {threadId: plan.thread});
      if (released.status !== 'unsubscribed') throw Error('source subscription release not verified');
      const unloadTimeout = options.timeout === undefined ? 75000 : context.timeout;
      await waitForSourceUnload(source, plan, context.timeout, unloadTimeout);
    }
    target ??= await openHost(plan.toSocket, context);
    const targetThread = (await target.call('thread/read', {threadId: plan.thread, includeTurns: false})).thread;
    verifyThread(targetThread, plan);
    if (options.reconcile) {
      const sourceThread = (await source.call('thread/read', {threadId: plan.thread, includeTurns: false})).thread;
      verifyThread(sourceThread, plan);
      if (sourceThread.status.type !== 'notLoaded') throw Error('source release not verified during reconciliation');
      if (!['idle', 'active'].includes(targetThread.status.type)) throw Error('target is not already loaded; reconciliation will not retry native acquisition');
    }
    const prior = await history(target, plan.thread);
    if (!matchesHistory(prior, plan, options.reconcile)) throw Error('target original persistent history mismatch');
    journal.phase = options.reconcile ? 'reconciling' : 'acquiring'; store.writeJsonAtomic(where, journalFile, journal);
    const native = await target.call('thread/resume', {threadId: plan.thread});
    verifyThread(native.thread, plan); verifyPolicy(native, plan.nativePolicy);
    if (!['idle', ...(options.reconcile ? ['active'] : [])].includes(native.thread.status.type)) throw Error('target native state changed; registration retained');
    const after = await history(target, plan.thread);
    if (!matchesHistory(after, plan, options.reconcile)) throw Error('resumed target original persistent history mismatch');
    journal.phase = 'verified'; store.writeJsonAtomic(where, journalFile, journal);
    unchanged();
    if (!registryAlreadyApplied) store.writeJsonAtomic(where, file, nextRegistry(recorded));
    journal.state = 'committed'; journal.phase = 'committed'; delete journal.error;
    store.writeJsonAtomic(where, journalFile, journal);
    process.stdout.write(JSON.stringify({state: 'migrated', role: plan.role, thread: plan.thread, socket: plan.toSocket, plan: plan.id}) + '\n'); return 0;
  } catch (error) {
    journal.state = 'unknown'; journal.error = error.message;
    try {store.writeJsonAtomic(where, journalFile, journal);} catch { /* Preserve last durable phase if journaling itself fails. */ }
    throw Error(`${error.message}; migration outcome unknown, journal retained; no native rollback claimed`);
  }
}
module.exports = {actions, run, policyOf, policyFor, verifyPolicy, upgradeId};
