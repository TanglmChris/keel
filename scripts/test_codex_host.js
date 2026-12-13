'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const http=require('node:http');
const crypto=require('node:crypto');
const os=require('node:os');
const path=require('node:path');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const cli=path.resolve(__dirname,'../bin/keel.js');
function run(args,action="status"){return new Promise(resolve=>{const p=spawn(process.execPath,['chat','mail','shift','patrol','tick','context','role','workflow'].includes(action)?[cli,action,...args]:[cli,'codex',action,...args]);let out='',err='';p.stdout.on('data',b=>out+=b);p.stderr.on('data',b=>err+=b);p.on('close',code=>resolve({code,out,err}));});}
function historicRecord(where, id) {
  const log = path.join(where.root, 'groups', 'team', 'log');
  fs.mkdirSync(log, {recursive: true});
  const file = path.join(log, id + '.md');
  fs.writeFileSync(file, 'Historic chat data.\n');
  return file;
}

test('retired coordination cannot process historical work', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keel-retired-coordination-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  require('node:child_process').execFileSync('git', ['init', '-q', dir]);
  const {createServer} = require('node:net');
  let connections = 0;
  const socket = path.join(dir, 'endpoint.sock');
  const peer = createServer(client => { connections += 1; client.destroy(); });
  await new Promise(resolve => peer.listen(socket, resolve));
  t.after(() => new Promise(resolve => peer.close(resolve)));
  const store = require('../src/core/role-state');
  const where = store.requireLocation(dir);
  store.setRole(where, 'worker');
  historicRecord(where, 'historical-work');
  const roleDir = path.join(where.root, 'codex-roles');
  fs.mkdirSync(roleDir);
  fs.writeFileSync(path.join(roleDir, 'worker.json'), JSON.stringify({
    state: 'managed', role: 'worker', thread: 'original', worktree: where.worktree, socket,
  }));
  const queue = path.join(where.root, 'shift', 'queue');
  fs.mkdirSync(queue, {recursive: true});
  fs.writeFileSync(path.join(queue, 'worker.json'), JSON.stringify({
    role: 'worker', session: 'historic-session', worktree: where.worktree, state: 'pending',
  }));
  const cfg = path.join(dir, 'keel');
  fs.mkdirSync(cfg);
  fs.writeFileSync(path.join(cfg, 'config.yaml'), 'patrol:\n  role: worker\n  every: 1m\n  runner: tick\n');
  function snapshot() {
    return fs.readdirSync(where.root, {recursive: true}).sort().filter(name => !name.startsWith('tick')).map(name => {
      const file = path.join(where.root, name);
      return [name, fs.statSync(file).isFile() ? fs.readFileSync(file) : null];
    });
  }
  const before = snapshot();
  for (const action of ['chat', 'mail', 'shift', 'patrol', 'drain']) {
    const result = await run([...(action === 'drain' ? [] : ['--help']), '--repo', dir], action);
    assert.notEqual(result.code, 0, `${action} unexpectedly ran`);
    assert.match(result.err, /retired/);
  }
  const agy = await new Promise(resolve => {
    const p = spawn(process.execPath, [cli, 'agy', 'drain', '--repo', dir]);
    let stderr = '';
    p.stderr.on('data', chunk => { stderr += chunk; });
    p.on('close', code => resolve({code, stderr}));
  });
  assert.notEqual(agy.code, 0);
  assert.match(agy.stderr, /retired/);
  const tick = await run(['--repo', dir, '--json'], 'tick');
  assert.equal(tick.code, 0, tick.err);
  assert.deepEqual(JSON.parse(tick.out), {sync: []});
  const context = await run([dir, '--json'], 'context');
  assert.equal(context.code, 0, context.err);
  assert.equal(JSON.parse(context.out).role, 'worker');
  assert.doesNotMatch(context.out, /"patrol"|"shift"|keel chat|keel shift/);
  for (const manifest of ['hooks/hooks.json', 'hooks/codex.json', 'hooks.json']) {
    const hooks = fs.readFileSync(path.join(__dirname, '../plugins/keel', manifest), 'utf8');
    assert.match(hooks, /session-start\.js/);
    assert.match(hooks, /pretooluse-guard\.js/);
    assert.doesNotMatch(hooks, /mail-hook\.js/);
  }
  for (const retired of ['chat/cli.js', 'mail.js', 'patrol.js', 'shift.js']) {
    assert.ok(!fs.existsSync(path.join(__dirname, '../src/core', retired)), `retired implementation still shipped: ${retired}`);
  }
  assert.equal(connections, 0);
  assert.deepEqual(snapshot(), before);
});

test('worktree role identity survives without chat', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keel-worktree-role-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const {execFileSync} = require('node:child_process');
  const primary = path.join(dir, 'primary');
  const sibling = path.join(dir, 'sibling');
  execFileSync('git', ['init', '-q', primary]);
  execFileSync('git', ['-C', primary, '-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'fixture', '--allow-empty']);
  execFileSync('git', ['-C', primary, 'worktree', 'add', '-q', '--detach', sibling]);
  async function role(worktree, ...args) {
    return run(['--repo', worktree, '--json', ...args], 'role');
  }
  const root = path.join(primary, '.git', 'keel-chat');
  assert.deepEqual(JSON.parse((await role(primary)).out), {role: null});
  assert.ok(!fs.existsSync(root));
  const original = await role(primary, '--set', 'worker');
  assert.equal(original.code, 0, original.err);
  assert.deepEqual(JSON.parse(original.out), {role: 'worker'});
  assert.deepEqual(JSON.parse((await role(primary)).out), {role: 'worker'});
  assert.deepEqual(JSON.parse((await role(sibling)).out), {role: null});
  for (const [worktree, name] of [[primary, 'different'], [sibling, 'worker']]) {
    const conflict = await role(worktree, '--set', name);
    assert.notEqual(conflict.code, 0);
    assert.match(conflict.err, /already bound/);
  }
  const registry = path.join(root, 'codex-roles');
  fs.mkdirSync(registry);
  fs.writeFileSync(path.join(registry, 'worker.json'), JSON.stringify({
    state: 'managed', role: 'worker', thread: 'original-thread', worktree: primary, socket: '/tmp/fixture.sock',
  }));
  const listed = await run(['--repo', sibling, '--json'], 'list');
  assert.equal(listed.code, 0, listed.err);
  assert.deepEqual(JSON.parse(listed.out).roles, [{role: 'worker', state: 'managed', worktree: primary,
    thread: 'original-thread', socket: '/tmp/fixture.sock', parked: false}]);
  const roles = path.join(root, 'roles.json');
  fs.writeFileSync(roles, JSON.stringify({[primary]: 'worker', [sibling]: 'legacy-worker'}));
  assert.deepEqual(JSON.parse((await role(sibling)).out), {role: 'legacy-worker'});
  assert.ok(!fs.existsSync(path.join(root, 'groups')));
});

test('list managed roles offline without draining or changing the shared mailbox', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keel-role-list-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  require('node:child_process').execFileSync('git', ['init', '-q', dir]);
  const store = require('../src/core/role-state');
  const where = store.requireLocation(dir);
  async function list() {
    const result = await run(['--repo', dir, '--json'], 'list');
    assert.equal(result.code, 0, result.err);
    return JSON.parse(result.out).roles;
  }
  assert.deepEqual(await list(), []);
  assert.ok(!fs.existsSync(where.root));
  const socket = path.join(dir, 'host.sock');
  let connections = 0;
  const server = require('node:net').createServer(peer => { connections++; peer.destroy(); });
  await new Promise(resolve => server.listen(socket, resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const registry = path.join(where.root, 'codex-roles');
  fs.mkdirSync(registry, {recursive: true});
  const bindings = {};
  for (const role of ['worker', 'paused', 'moved']) {
    const worktree = path.join(dir, role);
    bindings[worktree] = role === 'moved' ? 'other' : role;
    fs.mkdirSync(worktree);
    fs.writeFileSync(path.join(registry, role + '.json'), JSON.stringify({
      state: 'managed', role, worktree, thread: role + '-thread', socket, deliveries: {private: 'secret'},
    }));
  }
  fs.writeFileSync(path.join(where.root, 'roles.json'), JSON.stringify(bindings));
  historicRecord(where, 'old-group-only-record');
  const parked = path.join(where.root, 'parked');
  fs.mkdirSync(parked, {recursive: true});
  fs.writeFileSync(path.join(parked, 'paused.json'), JSON.stringify({role: 'paused', at: '2026-11-26T00:00:00Z'}));
  fs.writeFileSync(path.join(registry, 'broken.json'), '{');
  fs.writeFileSync(path.join(registry, 'broken-new.json'), JSON.stringify({state: 'creation-pending'}));
  function snapshot() {
    return fs.readdirSync(where.root, {recursive: true}).sort().map(name => {
      const file = path.join(where.root, name);
      return [name, fs.statSync(file).isFile() ? fs.readFileSync(file) : null];
    });
  }
  const before = snapshot();
  const rows = await list();
  assert.deepEqual(rows.map(row => row.role), ['broken', 'broken-new', 'moved', 'paused', 'worker']);
  assert.deepEqual(rows[0], {role: 'broken', state: 'invalid', worktree: null, thread: null, socket: null, parked: false, error: 'unreadable-registration'});
  assert.equal(rows[1].error, 'creation-pending');
  assert.equal(rows[2].error, 'binding-mismatch');
  assert.equal(rows[2].state, 'invalid');
  for (const row of rows.slice(3)) {
    assert.deepEqual(row, {role: row.role, state: 'managed', worktree: path.join(dir, row.role),
      thread: row.role + '-thread', socket, parked: row.role === 'paused'});
  }
  assert.deepEqual(await list(), rows);
  assert.deepEqual(snapshot(), before);
  assert.equal(connections, 0);
});

test('damaged delivery claims stay unknown and refuse offline replay', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keel-damaged-claim-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  require('node:child_process').execFileSync('git', ['init', '-q', dir]);
  const store = require('../src/core/role-state');
  const where = store.requireLocation(dir);
  const id = 'damaged-claim';
  const key = crypto.createHash('sha256').update(id).digest('hex');
  const registry = path.join(where.root, 'codex-roles', 'worker.json');
  const base = {state: 'managed', role: 'worker', worktree: where.worktree, socket: path.join(dir, 'offline.sock'), thread: 'original'};
  const args = ['--repo', dir, '--role', 'worker', '--record', id, '--json'];
  fs.mkdirSync(path.dirname(registry), {recursive: true});
  const cases = [
    [undefined, 'unrecorded'], [{}, 'unrecorded'],
    [{[key]: null}, 'unknown'], [{[key]: false}, 'unknown'], [{[key]: 0}, 'unknown'], [{[key]: ''}, 'unknown'],
    [null, 'invalid-map'], [false, 'invalid-map'], [[], 'invalid-map'],
  ];
  for (const [deliveries, expected] of cases) {
    const before = JSON.stringify({...base, deliveries});
    fs.writeFileSync(registry, before);
    const status = await run([...args, '--observe']);
    const missing = expected === 'unrecorded';
    if (expected === 'invalid-map') {
      assert.notEqual(status.code, 0);
      assert.match(status.err, /claim map/);
    } else {
      assert.equal(status.code, 0, status.err);
      const receipt = JSON.parse(status.out);
      assert.equal(receipt.state, expected, before);
      assert.equal(receipt.observation.state, 'unknown');
    }
    if (!missing) {
      const retry = await run([...args, '--text', 'must not run'], 'deliver');
      assert.notEqual(retry.code, 0);
      assert.match(retry.err, /outcome unknown/);
    }
    assert.equal(fs.readFileSync(registry, 'utf8'), before);
  }
});

test('managed CLI lifecycle, explicit delivery and frame boundaries',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'keel-host-'));const sock=path.join(dir,'host.sock');const requests=[];const requestDetails=[];const peers=[];const blank=new Set(),lost=new Set();let active=true,serial=0,uncertain=false,invalidHost=false,injectNotice=false,unloaded=false,resumeActive=false,resumeFails=false,resumeMismatch=false,readMismatch=false,resumeDelay=false,initNameFails=false;
 let observationTurn = null;
 let observationCursor = null;
 let repeatedObservationCursor = false;
 let observationTerminals = {data:[], nextCursor:null};
 const server=http.createServer();server.on('upgrade',(req,s)=>{peers.push(s);s.on('end',()=>{for(const id of blank)lost.add(id);});s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');let initialized=false;let buf=Buffer.alloc(0);s.on('data',chunk=>{buf=Buffer.concat([buf,chunk]);while(buf.length>=6){let n=buf[1]&127,off=2;if(n===126){if(buf.length<8)return;n=buf.readUInt16BE(2);off=4;}else if(n===127){if(buf.length<14)return;n=Number(buf.readBigUInt64BE(2));off=10;}if(buf.length<off+4+n)return;const mask=buf.subarray(off,off+4);const data=Buffer.from(buf.subarray(off+4,off+4+n));buf=buf.subarray(off+4+n);for(let i=0;i<data.length;i++)data[i]^=mask[i%4];const x=JSON.parse(data);requests.push(x.method);requestDetails.push(x);if(x.method==='initialized'){initialized=true;continue;}if(!x.id)continue;if(x.method!=='initialize'&&!initialized){s.destroy();return;}if(x.method==='thread/read'&&lost.has(x.params.threadId)){const b=Buffer.from(JSON.stringify({id:x.id,error:{message:'thread not loaded: '+x.params.threadId}}));s.write(Buffer.concat([Buffer.from([129,b.length]),b]));continue;}if(x.method==='thread/name/set'&&!initNameFails)blank.delete(x.params.threadId);if(x.method==='thread/name/set'&&initNameFails){const b=Buffer.from(JSON.stringify({id:x.id,error:{message:'fixture name persistence failure'}}));s.write(Buffer.concat([Buffer.from([129,b.length]),b]));continue;}if(x.method==='thread/resume'){if(resumeFails){const b=Buffer.from(JSON.stringify({id:x.id,error:{message:'fixture resume failure'}}));s.write(Buffer.concat([Buffer.from([129,b.length]),b]));continue;}unloaded=false;if(resumeActive)active=true;}const result=x.method==='initialize'?(invalidHost?{}:{userAgent:'test-host'}):x.method==='turn/start'?{turn:uncertain?{}:{id:'turn-fixture'}}:{thread:{id:x.method==='thread/start'?`fixture-thread-${++serial}`:(x.params.threadId||'fixture-thread'),status:{type:unloaded?'notLoaded':active?'active':'idle'},cwd:(x.method==='thread/read'&&readMismatch)||(x.method==='thread/resume'&&resumeMismatch)?'/wrong-worktree':dir}};if(x.method==='thread/read'&&x.params.includeTurns)result.thread.turns=observationTurn?[observationTurn]:[];if(x.method==='thread/backgroundTerminals/list'){delete result.thread;Object.assign(result,observationTerminals);}if(x.method==='thread/turns/list'){delete result.thread;result.data=observationCursor&&(!x.params.cursor||repeatedObservationCursor)?[{id:'newer-unrelated',status:'completed'}]:observationTurn?[observationTurn]:[];result.nextCursor=observationCursor&&(!x.params.cursor||repeatedObservationCursor)?observationCursor:null;}if(x.method==='thread/start')blank.add(result.thread.id);const b=Buffer.from(JSON.stringify({id:x.id,result}));const h=b.length<126?Buffer.from([129,b.length]):Buffer.from([129,126,b.length>>8,b.length&255]);const split=Math.floor(b.length/2);const frame=(op,body)=>Buffer.concat([body.length<126?Buffer.from([op,body.length]):Buffer.from([op,126,body.length>>8,body.length&255]),body]);if(injectNotice){const notice=Buffer.from(JSON.stringify({id:x.id,method:'server/notice',params:{}}));s.write(frame(129,notice));}const reply=()=>{if(!s.destroyed)s.write(Buffer.concat([frame(1,b.subarray(0,split)),frame(128,b.subarray(split))]));};if(resumeDelay&&x.method==='thread/resume')setTimeout(reply,5500).unref();else reply();}});});
 await new Promise(r=>server.listen(sock,r));
 try{const x=await run(['--socket',sock,'--thread','fixture-thread','--json']);assert.equal(x.code,0,x.err);assert.equal(JSON.parse(x.out).thread.status.type,'active');assert.deepEqual(requests.filter(x=>x!=='initialized'),['initialize','thread/read']);
 active=false;const {spawnSync}=require('node:child_process');spawnSync('git',['init','-q',dir]);
 const reserved=await run(['--socket',sock,'--repo',dir,'--role','keel','--json'],'start');assert.notEqual(reserved.code,0);assert.equal(serial,0,'reserved role must be rejected before thread/start');
 fs.mkdirSync(path.join(dir,'.git/keel-chat'),{recursive:true});fs.writeFileSync(path.join(dir,'.git/keel-chat/renames.json'),JSON.stringify({'old-role':'new-role'}));const renamed=await run(['--socket',sock,'--repo',dir,'--role','old-role'],'start');assert.notEqual(renamed.code,0);assert.match(renamed.err,/renamed/);assert.equal(serial,0);
 const started=await run(['--socket',sock,'--repo',dir,'--role','test-role','--json'],'start');assert.equal(started.code,0,started.err);
 assert.equal(JSON.parse(started.out).role,'test-role');
 const again=await run(['--socket',sock,'--repo',dir,'--role','test-role'],'start');assert.notEqual(again.code,0);assert.match(again.err,/already|exists/);
 const own=await run(['--repo',dir,'--role','test-role','--json']);assert.equal(own.code,0,own.err);
  const initialName = requestDetails.find(x=>x.method==='thread/name/set')?.params;
  assert.equal(initialName?.threadId, 'fixture-thread-1');
  assert.match(initialName?.name, /^test-role · G0 · \d{8}-\d{4} UTC$/);
 assert.equal(requests.filter(x=>x==='thread/start').length,1);
 const message=['--repo',dir,'--role','test-role','--record','fixture-record','--text','Run keel chat unread','--json'];
 const sent=await run(message,'deliver');assert.equal(sent.code,0,sent.err);
 const duplicate=await run(message,'deliver');assert.equal(duplicate.code,0,duplicate.err);assert.equal(requests.filter(x=>x==='turn/start').length,1);
 active=true;const waiting=await run(['--repo',dir,'--role','test-role','--note','finish fixture','--json'],'handover');assert.equal(waiting.code,0,waiting.err);assert.equal(JSON.parse(waiting.out).state,'waiting');assert.equal(serial,1);
 active=false;const handed=await run(['--repo',dir,'--role','test-role','--note','finish fixture','--json'],'handover');assert.equal(handed.code,0,handed.err);assert.equal(serial,2);
 const nextName = requestDetails.find(x=>x.method==='thread/name/set'&&x.params.threadId==='fixture-thread-2')?.params.name;
 assert.match(nextName, /^test-role · [a-f0-9]{10} · \d{8}-\d{4} UTC$/);
 const receiptFile=path.join(dir,'.git/keel-chat/codex-roles/test-role.json');
 const receiptArgs=['--repo',dir,'--role','test-role','--json'];
 const inspectReceipt=async record=>{
   const before=fs.readFileSync(receiptFile);
   const nativeRequests=requests.length;
   const query=await run([...receiptArgs,'--record',record]);
   assert.equal(query.code,0,query.err);
   const parsed=JSON.parse(query.out);
   return {parsed,before,nativeRequests};
 };
 const original=await inspectReceipt('fixture-record');
 assert.deepEqual(original.parsed,{
   role:'test-role',record:'fixture-record',state:'delivered',thread:'fixture-thread-1',turn:JSON.parse(sent.out).turn,
 },'delivery receipt must preserve its original thread');
 assert.equal(requests.length,original.nativeRequests);
 assert.deepEqual(fs.readFileSync(receiptFile),original.before);
 const observe=async (record, expected, methods)=>{
   const before=fs.readFileSync(receiptFile);
   const from=requestDetails.length;
   const query=await run([...receiptArgs,'--record',record,'--observe']);
   assert.equal(query.code,0,'native receipt observation should succeed: '+query.err);
   const observed=JSON.parse(query.out);
   assert.deepEqual(observed.observation,expected);
   assert.ok(requestDetails.slice(from).every(request=>request.params?.includeTurns!==true),'receipt query must avoid full native transcript');
   assert.deepEqual(requestDetails.slice(from).filter(request=>request.method!=='initialized').map(request=>request.method),methods);
   for (const request of requestDetails.slice(from)) {
     if (request.params?.threadId) assert.equal(request.params.threadId,observed.thread);
   }
   assert.deepEqual(fs.readFileSync(receiptFile),before);
 };
 const queryMethods=['initialize','thread/read','thread/turns/list','thread/backgroundTerminals/list'];
 const observedTurn=JSON.parse(sent.out).turn;
 observationTurn={id:observedTurn,status:'failed',error:{codexErrorInfo:'usageLimitExceeded'}};
 observationTerminals={data:[{itemId:'fixture-command',processId:'terminal-1'}],nextCursor:null};
 observationCursor='older-page';
 await observe('fixture-record',{state:'resource-exhausted',backgroundTerminals:'present'},['initialize','thread/read','thread/turns/list','thread/turns/list','thread/backgroundTerminals/list']);
 assert.deepEqual(requestDetails.findLast(request=>request.method==='thread/read').params,{threadId:'fixture-thread-1',includeTurns:false});
 const paged=requestDetails.filter(request=>request.method==='thread/turns/list');
 assert.deepEqual(paged.at(-2).params,{threadId:'fixture-thread-1',itemsView:'notLoaded',limit:50});
 assert.deepEqual(paged.at(-1).params,{threadId:'fixture-thread-1',itemsView:'notLoaded',limit:50,cursor:'older-page'});
 repeatedObservationCursor=true;
 await observe('fixture-record',{state:'unknown',backgroundTerminals:'present'},['initialize','thread/read','thread/turns/list','thread/turns/list','thread/backgroundTerminals/list']);
 repeatedObservationCursor=false;
 observationCursor=null;
 observationTurn.error.codexErrorInfo={responseTooManyFailedAttempts:{httpStatusCode:429}};
 observationTerminals={data:[],nextCursor:'partial'};
 await observe('fixture-record',{state:'failed',backgroundTerminals:'unknown'},queryMethods);
 observationTurn={id:'wrong-native-turn', status:'completed'};
 observationTerminals={data:[],nextCursor:null};
 await observe('fixture-record',{state:'unknown',backgroundTerminals:'none-observed'},queryMethods);
 readMismatch=true;
 await observe('fixture-record',{state:'unknown',backgroundTerminals:'unknown'},['initialize','thread/read']);
 readMismatch=false;
 const uncertainTodo = {id: 'ambiguous-native-receipt'};
 const turnsBeforeUnknown = requests.filter(x => x === 'turn/start').length;
 uncertain=true;const failedMessage=['--repo',dir,'--role','test-role','--record',uncertainTodo.id,'--text','read pending','--json'];const failed=await run(failedMessage,'deliver');assert.notEqual(failed.code,0);const retried=await run(failedMessage,'deliver');assert.notEqual(retried.code,0);assert.match(retried.err,/unknown/);assert.equal(requests.filter(x=>x==='turn/start').length,turnsBeforeUnknown+1);
 const lock=path.join(dir,'.git/keel-chat/codex-roles/test-role.json.lock');fs.writeFileSync(lock,'owned by another process');const locked=await run(message,'deliver');assert.notEqual(locked.code,0);assert.equal(fs.readFileSync(lock,'utf8'),'owned by another process');fs.unlinkSync(lock);
 const registry=JSON.parse(fs.readFileSync(path.join(dir,'.git/keel-chat/codex-roles/test-role.json')));assert.equal(registry.history.length,1);assert.equal(registry.history[0].note,'finish fixture');
 const pending=await inspectReceipt(uncertainTodo.id);
 assert.deepEqual(pending.parsed,{role:'test-role',record:uncertainTodo.id,state:'unknown',thread:'fixture-thread-2',turn:null});
 assert.equal(requests.length,pending.nativeRequests);
 assert.deepEqual(fs.readFileSync(receiptFile),pending.before);
 const absent=await inspectReceipt('unrecorded-fixture');
 assert.deepEqual(absent.parsed,{role:'test-role',record:'unrecorded-fixture',state:'unrecorded',thread:null,turn:null});
 assert.equal(requests.length,absent.nativeRequests);
 const legacyRecord='legacy-receipt';
 const legacyKey=require('node:crypto').createHash('sha256').update(legacyRecord).digest('hex');
 registry.deliveries[legacyKey]={record:legacyRecord,state:'delivered',turn:'old-native-turn'};
 fs.writeFileSync(receiptFile,JSON.stringify(registry));
 const legacy=await inspectReceipt(legacyRecord);
 assert.deepEqual(legacy.parsed,{role:'test-role',record:legacyRecord,state:'delivered',thread:null,turn:'old-native-turn'});
 assert.equal(requests.length,legacy.nativeRequests);
 assert.deepEqual(fs.readFileSync(receiptFile),legacy.before);
 await observe(legacyRecord,{state:'unknown',backgroundTerminals:'unknown'},[]);
 await observe(uncertainTodo.id,{state:'unknown',backgroundTerminals:'unknown'},[]);
 await observe('unrecorded-fixture',{state:'unknown',backgroundTerminals:'unknown'},[]);


 uncertain=false;const large=await run(['--repo',dir,'--role','test-role','--record','large-record','--text','x'.repeat(70000),'--json'],'deliver');assert.equal(large.code,0,large.err);
 const raceBefore=requests.filter(x=>x==='turn/start').length;const raceArgs=['--repo',dir,'--role','test-role','--record','concurrent-record','--text','concurrent fixture','--json'];const raced=await Promise.all([run(raceArgs,'deliver'),run(raceArgs,'deliver')]);assert.ok(raced.some(x=>x.code===0));assert.equal(requests.filter(x=>x==='turn/start').length,raceBefore+1);
 // An unloaded owned thread is not an unrelated desktop session.
 const recoveryArgs=record=>['--repo',dir,'--role','test-role','--record',record,'--text','recovery round','--json'];
 const resumes=()=>requests.filter(x=>x==='thread/resume').length;
 const turns=()=>requests.filter(x=>x==='turn/start').length;
 unloaded=true;let rb=resumes(),tb=turns();
 const unloadedDuplicate=await run(recoveryArgs('large-record'),'deliver');assert.equal(unloadedDuplicate.code,0,unloadedDuplicate.err);assert.equal(JSON.parse(unloadedDuplicate.out).state,'already-delivered');assert.equal(resumes(),rb);assert.equal(turns(),tb);
 const recovered=await run(recoveryArgs('recovery-record'),'deliver');assert.equal(recovered.code,0,recovered.err);assert.equal(JSON.parse(recovered.out).state,'delivered');assert.equal(resumes(),rb+1);assert.equal(turns(),tb+1);assert.equal(serial,2);
 const resumeRequest=requestDetails.find(x=>x.method==='thread/resume');assert.deepEqual(resumeRequest.params,{threadId:'fixture-thread-2',excludeTurns:true,serviceName:'keel'});
 unloaded=true;rb=resumes();tb=turns();const recoveredDuplicate=await run(recoveryArgs('recovery-record'),'deliver');assert.equal(recoveredDuplicate.code,0,recoveredDuplicate.err);assert.equal(resumes(),rb);assert.equal(turns(),tb);
 const unknown=await run(recoveryArgs(uncertainTodo.id),'deliver');assert.notEqual(unknown.code,0);assert.match(unknown.err,/unknown/);assert.equal(resumes(),rb);
 resumeActive=true;const busyRecovery=await run(recoveryArgs('busy-recovery'),'deliver');assert.equal(busyRecovery.code,0,busyRecovery.err);assert.equal(JSON.parse(busyRecovery.out).state,'waiting');assert.equal(turns(),tb);resumeActive=false;active=false;
 unloaded=true;resumeFails=true;const failedRecovery=await run(recoveryArgs('failed-recovery'),'deliver');assert.notEqual(failedRecovery.code,0);assert.match(failedRecovery.err,/fixture resume failure/);assert.equal(turns(),tb);resumeFails=false;
 unloaded=true;resumeMismatch=true;const mismatchRecovery=await run(recoveryArgs('mismatch-recovery'),'deliver');assert.notEqual(mismatchRecovery.code,0);assert.match(mismatchRecovery.err,/identity/);assert.equal(turns(),tb);resumeMismatch=false;
 unloaded=true;readMismatch=true;rb=resumes();const wrongRead=await run(recoveryArgs('wrong-read'),'deliver');assert.notEqual(wrongRead.code,0);assert.equal(resumes(),rb);readMismatch=false;
 unloaded=true;resumeDelay=true;const slowResume=await run(recoveryArgs('cold-recovery'),'deliver');assert.equal(slowResume.code,0,slowResume.err);unloaded=true;const explicitDeadline=await run([...recoveryArgs('short-deadline'),'--timeout','100'],'deliver');assert.notEqual(explicitDeadline.code,0);assert.match(explicitDeadline.err,/thread\/resume timeout/);resumeDelay=false;unloaded=true;rb=resumes();tb=turns();
 const wrongEndpoint=await run([...recoveryArgs('wrong-endpoint'),'--socket',path.join(dir,'other.sock')],'deliver');assert.notEqual(wrongEndpoint.code,0);assert.match(wrongEndpoint.err,/endpoint mismatch/);assert.equal(resumes(),rb);
 const roleFile=path.join(dir,'.git/keel-chat/codex-roles/test-role.json'),savedRole=fs.readFileSync(roleFile);fs.unlinkSync(roleFile);const notOwned=await run(recoveryArgs('not-owned'),'deliver');assert.notEqual(notOwned.code,0);assert.equal(resumes(),rb);fs.writeFileSync(roleFile,savedRole);
 const unloadedHandover=await run(['--repo',dir,'--role','test-role','--note','not an implicit resume'],'handover');assert.notEqual(unloadedHandover.code,0);assert.equal(resumes(),rb);assert.equal(serial,2);unloaded=false;
 injectNotice=true;const notified=await run(['--socket',sock,'--json']);assert.equal(notified.code,0,notified.err);assert.equal(JSON.parse(notified.out).host.userAgent,'test-host');injectNotice=false;
 invalidHost=true;const malformed=await run(['--socket',sock,'--json']);assert.notEqual(malformed.code,0);assert.match(malformed.err,/identity/i);invalidHost=false;
 const bad=await run(['--socket',path.join(dir,'missing'),'--timeout','100']);assert.notEqual(bad.code,0);assert.match(bad.err,/connect|ENOENT/i);
 initNameFails=true;active=false;const beforeFailedHandover=serial;const failedInitHandover=await run(['--repo',dir,'--role','test-role','--note','retain failed successor','--json'],'handover');assert.notEqual(failedInitHandover.code,0);assert.match(failedInitHandover.err,/fixture name persistence failure/);const pendingHandover=JSON.parse(fs.readFileSync(roleFile));assert.equal(pendingHandover.thread,'fixture-thread-2');assert.equal(pendingHandover.handover.thread,`fixture-thread-${beforeFailedHandover+1}`);const retryHandover=await run(['--repo',dir,'--role','test-role','--note','retry must not replace'],'handover');assert.notEqual(retryHandover.code,0);assert.equal(serial,beforeFailedHandover+1);
 fs.unlinkSync(roleFile);const beforeFailedStart=serial;const failedInitStart=await run(['--socket',sock,'--repo',dir,'--role','test-role','--json'],'start');assert.notEqual(failedInitStart.code,0);assert.match(failedInitStart.err,/fixture name persistence failure/);const pendingStart=JSON.parse(fs.readFileSync(roleFile));assert.equal(pendingStart.state,'creation-pending');assert.equal(pendingStart.thread,`fixture-thread-${beforeFailedStart+1}`);const retryStart=await run(['--socket',sock,'--repo',dir,'--role','test-role'],'start');assert.notEqual(retryStart.code,0);assert.equal(serial,beforeFailedStart+1);
 initNameFails=false;fs.unlinkSync(roleFile);readMismatch=true;const badIdentityStart=await run(['--socket',sock,'--repo',dir,'--role','test-role'],'start');assert.notEqual(badIdentityStart.code,0);assert.match(badIdentityStart.err,/identity/);
 }finally{peers.forEach(s=>s.destroy());await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true});}
});
test('silent endpoint fails before the deadline',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'keel-silent-')),sock=path.join(dir,'host.sock');const server=http.createServer();const peers=[];server.on('connection',s=>peers.push(s));await new Promise(r=>server.listen(sock,r));
 try{const before=Date.now();const x=await run(['--socket',sock,'--timeout','100']);assert.notEqual(x.code,0);assert.match(x.err,/timeout/);assert.ok(Date.now()-before<3000);}finally{peers.forEach(s=>s.destroy());await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true});}
});

test('native patch guard checks every source and move destination', () => {
  const {spawnSync} = require('node:child_process');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'keel-native-guard-'));
  const hook = path.resolve(__dirname, '../plugins/keel/scripts/pretooluse-guard.js');
  try {
    fs.mkdirSync(path.join(dir, 'keel'));
    fs.mkdirSync(path.join(dir, 'openspec/changes/fixture'), {recursive: true});
    fs.writeFileSync(path.join(dir, 'openspec/changes/fixture/tasks.md'), '- [ ] 1.1 fixture\n');
    fs.writeFileSync(path.join(dir, 'keel/guard.json'), JSON.stringify({schema:'keel-write-guard/v1',change:'fixture',task:'1.1',touch:['allowed.txt'],authority:[{path:'openspec/changes/fixture/tasks.md',sha256:'0'.repeat(64)}]}));
    const check = patch => {
      const r = spawnSync(process.execPath, [hook], {cwd:dir,encoding:'utf8',input:JSON.stringify({cwd:dir,tool_name:'apply_patch',tool_input:{command:patch}})});
      assert.equal(r.status,0,r.stderr);
      return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput : null;
    };
    assert.equal(check('*** Begin Patch\n*** Add File: forbidden.txt\n+bad\n*** End Patch').permissionDecision,'deny');
    assert.equal(check('*** Begin Patch\n*** Update File: allowed.txt\n*** Move to: forbidden.txt\n@@\n-old\n+new\n*** End Patch').permissionDecision,'deny');
    assert.equal(check('*** Begin Patch\n*** Add File: allowed.txt\n+ok\n*** End Patch'),null);
    const config=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../plugins/keel/hooks/codex.json')));
    assert.ok(config.hooks.PreToolUse.some(group=>new RegExp(group.matcher).test('Bash')));
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});

test('public capability and help distinguish managed host from native enforcement', () => {
  const {spawnSync}=require('node:child_process');
  const result=spawnSync(process.execPath,[cli,'capabilities','--target','codex','--json'],{encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  const capabilities=JSON.parse(result.stdout);
  assert.equal(capabilities.host.managedRoles.level,'manual');
  assert.match(capabilities.host.managedRoles.evidence,/explicit.*endpoint/);
  assert.equal(capabilities.guard.enforcement.level,'manual');
  assert.equal(capabilities.compaction.postCompactReinjection.level,'manual');
  const help=spawnSync(process.execPath,[cli,'--help'],{encoding:'utf8'});
  assert.match(help.stdout,/keel codex status\|start\|deliver\|handover/);
});

async function reviewerHost({onTurnStart,onFinalItems,userAgent=()=>'native-reviewer-fixture'}={}) {
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'keel-reviewer-'));
 require('node:child_process').spawnSync('git',['init','-q',dir]);
 const sock=path.join(dir,'host.sock'),requests=[],threads=new Map(),peers=[],turnReviewers=[];
 let serial=0,rejectPersistence=false,mismatch=false,dropStartReply=false;
 const server=http.createServer();
 server.on('upgrade',(req,s)=>{
  s.on("error",error => { if (error.code !== "ECONNRESET") throw error; });
  peers.push(s);s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
  let buf=Buffer.alloc(0), experimentalApi=false;s.on('end',()=>{for(const t of threads.values()){t.loaded=false;t.reviewer=t.savedReviewer;}});
  s.on('data',chunk=>{buf=Buffer.concat([buf,chunk]);while(buf.length>=6){let n=buf[1]&127,off=2;if(n===126){if(buf.length<8)return;n=buf.readUInt16BE(2);off=4;}else if(n===127){if(buf.length<14)return;n=Number(buf.readBigUInt64BE(2));off=10;}if(buf.length<off+4+n)return;const mask=buf.subarray(off,off+4),data=Buffer.from(buf.subarray(off+4,off+4+n));buf=buf.subarray(off+4+n);for(let i=0;i<data.length;i++)data[i]^=mask[i%4];const x=JSON.parse(data);requests.push(x);if(!x.id)continue;
   let result={},error;const p=x.params||{};let t=threads.get(p.threadId);
   const reply=()=>({thread:{id:t.id,cwd:t.cwd||dir,name:t.name,createdAt:Date.UTC(2026,11,13,8,24)/1000,status:{type:t.status||(t.loaded?'idle':'notLoaded'),activeFlags:t.activeFlags}},approvalsReviewer:mismatch?'user':t.reviewer,approvalPolicy:'on-request',sandbox:{type:'workspaceWrite',networkAccess:false,writableRoots:[]}});
   if(x.method==='initialize'){experimentalApi=p.capabilities?.experimentalApi===true;result={userAgent:userAgent()};}
   else if(x.method==='thread/start'){t={id:'reviewer-'+ ++serial,cwd:p.cwd,reviewer:p.approvalsReviewer||'user',savedReviewer:'user',loaded:true};threads.set(t.id,t);result=reply();}
   else if(x.method==='thread/list'){
    const candidate=threads.get(p.includedThreadIds?.[0]);
    result={data:candidate && !candidate.foreign && p.currentAccountOnly && (candidate.status==='archived')===p.archived
      ? [{id:candidate.id}] : [],nextCursor:null};
   }
   else if(x.method==='thread/read' && t.omitPolicy)result={thread:reply().thread};
   else if(x.method==='thread/queue/list')result={data:t.queue||[],nextCursor:null};
   else if(x.method==='thread/goal/get')result={goal:t.goal||null};
   else if(x.method==='thread/turns/list')result={data:t.turns || [],nextCursor:null};
   else if(x.method==='thread/backgroundTerminals/list'){
    t.onBackgroundTerminals?.();
    if(t.backgroundError)error={message:'terminal inventory unavailable'};
    else result=t.backgroundTerminals ?? {data:[],nextCursor:null};
   }
   else if(x.method==='thread/items/list')result={data:t.items || [],nextCursor:null};
   else if(x.method==='thread/name/set'){t.name=p.name;}
   else if(x.method==='thread/settings/update'){if(rejectPersistence)error={message:'native reviewer persistence rejected'};else t.savedReviewer=t.reviewer=p.approvalsReviewer;}
   else if(x.method==='thread/read')result=reply();
   else if(x.method==='thread/resume'){if(p.runtimeWorkspaceRoots!==undefined&&!experimentalApi)error={message:'thread/resume.runtimeWorkspaceRoots requires experimentalApi capability'};else if(t.resumeError)error={message:t.resumeError};else {t.loaded=true;t.cwd=p.cwd||t.cwd;t.reviewer=p.approvalsReviewer||t.savedReviewer;result=reply();if(t.longHistory && !p.excludeTurns)result.thread.turns=[{text:"x".repeat(16*1024*1024)}];if(t.wrongResumeCwd)result.thread.cwd='/wrong-resumed-cwd';}}
   else if(x.method==='turn/start'){t.reviewer=p.approvalsReviewer||t.reviewer;turnReviewers.push(t.reviewer);t.savedReviewer=t.reviewer;result={turn:{id:'reviewer-turn-'+turnReviewers.length}};}
   else error={message:'unsupported fixture RPC '+x.method};
   if(dropStartReply&&x.method==='thread/start')continue;
   const send = (payload = result) => {
    const body=Buffer.from(JSON.stringify({id:x.id,...error?{error}:{result:payload}}));
    const h=Buffer.alloc(body.length<126?2:body.length<=65535?4:10);
    h[0]=129;h[1]=h.length===2?body.length:h.length===4?126:127;
    if(h.length===4)h.writeUInt16BE(body.length,2);
    if(h.length===10)h.writeBigUInt64BE(BigInt(body.length),2);
    if (!s.destroyed) s.write(Buffer.concat([h,body]));
   };
   if (x.method === 'turn/start' && onTurnStart) onTurnStart(send);
   else if (x.method === 'thread/items/list' && onFinalItems) onFinalItems(send, p);
   else send();
  }});
 });
 await new Promise(r=>server.listen(sock,r));
 return {dir,sock,requests,threads,turnReviewers,dropStartReply:()=>{dropStartReply=true;},rejectPersistence:()=>{rejectPersistence=true;},allowPersistence:()=>{rejectPersistence=false;},mismatch:()=>{mismatch=true;},args:(reviewer='auto_review')=>['--socket',sock,'--repo',dir,'--role','reviewer-worker','--approvals-reviewer',reviewer,'--json'],close:async()=>{peers.forEach(p=>p.destroy());await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true});}};
}

test('workflow result delivery enrolls only a new external attempt', async () => {
  let loseReply = false;
  const host = await reviewerHost({onTurnStart: send => loseReply ? send({turn: {}}) : send()});
  try {
    const started = await run(host.args(), 'start');
    assert.equal(started.code, 0, started.err);
    const thread = JSON.parse(started.out).thread;
    const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--json'];
    const deliver = (id, ...flags) => run([...args, '--record', id, '--text', 'Review the fixture', ...flags], 'deliver');
    const status = id => run([...args, '--record', id], 'status');
    const turns = () => host.requests.filter(request => request.method === 'turn/start');
    const root = path.join(host.dir, '.git', 'keel-chat');
    const file = path.join(root, 'codex-roles', 'reviewer-worker.json');

    const first = await deliver('package.a1', '--expect-result');
    assert.equal(first.code, 0, first.err);
    const receipt = JSON.parse((await status('package.a1')).out);
    assert.equal(receipt.thread, thread);
    assert.equal(receipt.turn, JSON.parse(first.out).turn);
    assert.equal(turns()[0].params.threadId, thread);
    assert.match(turns()[0].params.input[0].text, /"attemptId":"package\.a1","result":/);
    assert.equal(fs.existsSync(path.join(root, 'groups')), false);
    assert.equal(fs.existsSync(path.join(root, 'cursors')), false);
    const repeat = await deliver('package.a1', '--expect-result');
    assert.equal(repeat.code, 0, repeat.err);
    assert.deepEqual([JSON.parse(repeat.out).state, JSON.parse(repeat.out).turn, turns().length],
      ['already-delivered', receipt.turn, 1]);

    const plain = await deliver('plain.a1');
    assert.equal(plain.code, 0, plain.err);
    const before = fs.readFileSync(file);
    assert.match((await deliver('plain.a1', '--expect-result')).err, /already delivered without a workflow result/);
    const store = require('../src/core/role-state');
    const where = store.requireLocation(host.dir);
    const former = 'legacy-workflow';
    historicRecord(where, former);
    assert.match((await deliver(former, '--expect-result')).err, /existing chat record/);
    assert.match((await deliver('../different', '--expect-result')).err, /attempt ID/);
    assert.deepEqual(fs.readFileSync(file), before);
    assert.equal(turns().length, 2);

    loseReply = true;
    assert.match((await deliver('uncertain.a1', '--expect-result')).err, /no turn identity/);
    assert.equal(JSON.parse((await status('uncertain.a1')).out).state, 'unknown');
    const pending = fs.readFileSync(file);
    assert.match((await deliver('uncertain.a1', '--expect-result')).err, /outcome unknown/);
    assert.deepEqual(fs.readFileSync(file), pending);
    assert.equal(turns().length, 3);
  } finally {
    await host.close();
  }
});

async function workflowResultFixture(t, options) {
  const host = await reviewerHost(options);
  t.after(() => host.close());
  const start = await run(host.args(), 'start');
  assert.equal(start.code, 0, start.err);
  const thread = JSON.parse(start.out).thread;
  const native = host.threads.get(thread);
  const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--json'];
  const registry = path.join(host.dir, '.git', 'keel-chat', 'codex-roles', 'reviewer-worker.json');
  const deliver = (id, ...flags) => run([...args, '--record', id, '--text', 'Review the fixture', ...flags], 'deliver');
  const read = async id => {
    const result = await run([...args, '--record', id, '--timeout', '1000'], 'result');
    assert.equal(result.code, 0, result.err);
    return JSON.parse(result.out);
  };
  return {host, native, thread, registry, deliver, read};
}

test('role doctor inspects health without activation', async t => {
  const {host, native, registry} = await workflowResultFixture(t);
  const role = 'reviewer-worker';
  const args = ['--repo', host.dir, '--role', role, '--json'];
  const check = async state => {
    const bytes = fs.readFileSync(registry);
    const cursor = host.requests.length;
    const call = await run(args, 'doctor');
    assert.equal(call.code, 0, call.err);
    assert.equal(JSON.parse(call.out).state, state, call.out);
    assert.deepEqual(fs.readFileSync(registry), bytes);
    assert.ok(host.requests.slice(cursor).every(x => ['initialize','initialized','thread/read','thread/list',
      'thread/turns/list','thread/queue/list','thread/goal/get','thread/backgroundTerminals/list'].includes(x.method)));
  };
  const original = fs.readFileSync(registry);
  const change = fields => fs.writeFileSync(registry, JSON.stringify({...JSON.parse(original), ...fields}));
  for (const state of ['idle', 'active', 'notLoaded', 'archived']) {
    native.status = state;
    await check(state);
  }
  native.status = 'idle';
  native.queue = [{}]; await check('queued'); native.queue = [];
  native.goal = {}; await check('goal'); native.goal = null;
  native.backgroundTerminals = {data:[{}]}; await check('background'); delete native.backgroundTerminals;
  change({deliveries: {pending: {state:'pending'}}}); await check('pending');
  change({role:'wrong'}); await check('conflict');
  change({state:'retired'}); await check('retired');
  change({socket:host.sock+'.missing'}); await check('unreachable');
  change({});
  native.cwd = host.dir + '/wrong'; await check('identity-drift'); delete native.cwd;
  host.mismatch(); await check('policy-drift');
});

test('role adoption confirms an exact foreground successor and fences old callers', async t => {
  const {host, native, thread, registry, deliver, read} = await workflowResultFixture(t);
  const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--json'];
  const historic = 'old-attempt';
  assert.equal((await deliver(historic, '--expect-result')).code, 0);
  native.status = 'idle';
  native.turns = [{id:'reviewer-turn-1', status:'completed'}];
  native.items = [{turnId:'reviewer-turn-1', item:{type:'agentMessage', phase:'final_answer',
    text:JSON.stringify({attemptId:historic, result:'old evidence'})}}];
  const target = 'chosen-frontend';
  const foreground = {...native, id:target, turns:[{id:'front-turn',status:'completed'}], items:[]};
  host.threads.set(target, foreground);
  const original = fs.readFileSync(registry);
  const doctor = (...checks) => run([...args, ...checks], 'doctor');
  const adopt = (...checks) => run([...args, '--thread', target, '--generation', '0', ...checks], 'adopt');
  const start = host.requests.length;
  const observed = await doctor('--thread', thread, '--generation', '0');
  assert.equal(observed.code, 0, observed.err);
  assert.equal(JSON.parse(observed.out).matches.thread, true);
  assert.equal(JSON.parse(observed.out).matches.generation, true);
  assert.equal(JSON.parse((await doctor('--thread', target, '--generation', '1')).out).matches.thread, false);
  assert.ok(!host.requests.slice(start).some(x => x.method === 'thread/resume'));
  const preview = await adopt();
  assert.equal(preview.code, 0, preview.err);
  const token = JSON.parse(preview.out).confirm;
  foreground.status = 'active';
  assert.notEqual((await adopt('--confirm', token)).code, 0);
  foreground.status = 'idle';
  foreground.cwd = host.dir + '/other';
  assert.notEqual((await adopt('--confirm', token)).code, 0);
  foreground.cwd = native.cwd;
  foreground.foreign = true;
  assert.notEqual((await adopt('--confirm', token)).code, 0);
  foreground.foreign = false;
  foreground.reviewer = foreground.savedReviewer = native.reviewer === 'user' ? 'auto_review' : 'user';
  assert.notEqual((await adopt('--confirm', token)).code, 0);
  foreground.reviewer = foreground.savedReviewer = native.reviewer;
  assert.deepEqual(fs.readFileSync(registry), original);
  const before = host.requests.length;
  const accepted = await adopt('--confirm', token);
  assert.equal(accepted.code, 0, accepted.err);
  assert.equal(JSON.parse(accepted.out).thread, target);
  assert.ok(!host.requests.slice(before).some(x =>
    ['thread/start','thread/name/set','thread/settings/update','turn/start'].includes(x.method)));
  assert.notEqual((await adopt('--confirm', token)).code, 0);
  assert.equal(JSON.parse((await doctor('--thread', target, '--generation', '1')).out).matches.generation, true);
  assert.match((await run([...args, '--note', 'must not replace adopted thread'], 'handover')).err, /separate successor authorization/);
  assert.equal((await read(historic)).resultObservation.state, 'available');
  const dispatch = (...flags) => run(['deliver', ...args, '--record', 'new-attempt', '--text', 'Work', ...flags], 'workflow');
  const turnCount = host.turnReviewers.length;
  assert.equal(JSON.parse((await dispatch()).out).submission.reason, 'generation-required');
  assert.equal(JSON.parse((await dispatch('--generation', '0')).out).submission.reason, 'generation-mismatch');
  assert.notEqual((await deliver('old-caller', '--generation', '0')).code, 0);
  assert.equal(host.turnReviewers.length, turnCount);
  assert.equal(JSON.parse((await dispatch('--generation', '1')).out).submission.state, 'acknowledged');
  assert.equal(host.requests.filter(x => x.method === 'turn/start').at(-1).params.threadId, target);
});

test('new Codex generations have stable UTC titles without renaming on recovery', async t => {
  const {host, native, thread} = await workflowResultFixture(t);
  const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--json'];
  assert.equal(native.name, 'reviewer-worker · G0 · 20261213-0824 UTC');
  let source = thread;
  for (const generation of [1, 2]) {
    host.threads.get(source).status = 'idle';
    const preview = await run(args, 'reset');
    assert.equal(preview.code, 0, preview.err);
    const confirmation = await run([...args, '--confirm', JSON.parse(preview.out).confirm], 'reset');
    assert.equal(confirmation.code, 0, confirmation.err);
    source = JSON.parse(confirmation.out).thread;
    assert.equal(host.threads.get(source).name, `reviewer-worker · G${generation} · 20261213-0824 UTC`);
  }
  const current = host.threads.get(source);
  current.name = 'operator title';
  current.status = undefined;
  current.loaded = false;
  const recovered = await run(args, 'recover');
  assert.equal(recovered.code, 0, recovered.err);
  assert.equal(current.name, 'operator title');
});

test('role generation fences concurrent changes, preserves results and retires', async t => {
  const {host, native, registry, deliver, read} = await workflowResultFixture(t);
  const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--json'];
  const call = (action, token) => run([...args, ...(token ? ['--confirm', token] : [])], action);
  const record = () => JSON.parse(fs.readFileSync(registry));
  const put = entry => fs.writeFileSync(registry, JSON.stringify(entry));
  const id = 'finished-01';
  assert.equal((await deliver(id, '--expect-result')).code, 0);
  native.status = 'idle';
  native.turns = [{id:'reviewer-turn-1', status:'completed'}];
  native.items = [{turnId:'reviewer-turn-1', item:{type:'agentMessage',phase:'final_answer',
    text:JSON.stringify({attemptId:id,result:'checked'})}}];
  native.omitPolicy = true;
  const cursor = host.requests.length;
  const original = record();
  const preview = await call('reset');
  assert.equal(preview.code, 0, preview.err);
  assert.equal(host.requests.slice(cursor).some(x => x.method === 'thread/resume'), false);
  assert.match(JSON.parse(preview.out).policyCheck, /excludeTurns/);
  const token = JSON.parse(preview.out).confirm;
  assert.match(token, /^[0-9a-f]{64}$/);
  assert.equal(host.threads.size, 1);
  put({...original, registration:{plan:'frontend'}});
  assert.notEqual((await call('reset', token)).code, 0);
  put({...original, note:'other'});
  assert.notEqual((await call('reset', token)).code, 0);
  put(original);
  native.queue = [{}];
  assert.notEqual((await call('reset', token)).code, 0);
  native.queue = [];
  assert.equal(host.threads.size, 1);
  const current = JSON.parse((await call('reset')).out).confirm;
  const races = await Promise.all([call('reset',current),call('reset',current)]);
  assert.equal(races.filter(x => x.code === 0).length, 1, JSON.stringify(races));
  assert.equal(host.threads.size, 2);
  const next = record();
  assert.equal(next.generation, 1);
  assert.notEqual(next.thread, original.thread);
  assert.equal(next.socket, original.socket);
  assert.equal(next.approvalsReviewer, original.approvalsReviewer);
  assert.deepEqual(next.deliveries, original.deliveries);
  assert.equal((await read(id)).resultObservation.text, 'checked');
  assert.equal(host.turnReviewers.length, 1);
  const portable = async record => {
    const response = await run(['deliver', ...args, '--record', record, '--text', 'test'], 'workflow');
    assert.equal(response.code, 0, response.err);
    return JSON.parse(response.out).submission;
  };
  assert.deepEqual(await portable(id), {state:'refused', reason:'historical-attempt'});
  const duplicate = await deliver(id, '--expect-result');
  assert.notEqual(duplicate.code, 0);
  assert.equal(host.turnReviewers.length, 1);
  const fresh = host.threads.get(next.thread);
  fresh.status = 'idle';
  assert.equal((await deliver('new-02', '--expect-result')).code, 0);
  fresh.turns = [{id:'reviewer-turn-2',status:'completed'}];
  assert.equal(host.turnReviewers.length, 2);
  const retire = JSON.parse((await call('retire')).out);
  assert.equal((await call('retire', retire.confirm)).code, 0);
  assert.equal(record().state, 'retired');
  assert.deepEqual(await portable('third'), {state:'refused', reason:'role-retired'});
  assert.notEqual((await deliver('third')).code, 0);
  assert.equal((await read(id)).resultObservation.text,'checked');
  const historical = await run(['result', ...args, '--record', id], 'workflow');
  assert.equal(JSON.parse(historical.out).result.text, 'checked');
  assert.equal(JSON.parse((await call('doctor')).out).state,'retired');
  assert.equal(host.turnReviewers.length, 2);
});

test('role generation recovers only the exact journaled successor', async t => {
  const {host, native, registry, deliver} = await workflowResultFixture(t);
  native.status = 'idle';
  const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--json'];
  const plan = JSON.parse((await run(args, 'reset')).out);
  host.rejectPersistence();
  const failed = await run([...args,'--confirm',plan.confirm], 'reset');
  assert.notEqual(failed.code, 0);
  const pending = JSON.parse(fs.readFileSync(registry));
  assert.ok(pending.generationChange.successor);
  assert.notEqual((await deliver('during-change')).code, 0);
  assert.equal(host.turnReviewers.length, 0);
  host.allowPersistence();
  const drift = await run([...args,'--confirm',plan.confirm], 'reset');
  assert.notEqual(drift.code, 0);
  assert.match(drift.err, /policy mismatch/);
  // An independent owner restores the previously approved native policy.
  const staged = host.threads.get(pending.generationChange.successor);
  staged.savedReviewer = staged.reviewer = 'auto_review';
  staged.status = 'idle';
  const recovered = await run([...args,'--confirm',plan.confirm], 'reset');
  assert.equal(recovered.code, 0, recovered.err);
  assert.equal(JSON.parse(fs.readFileSync(registry)).thread,pending.generationChange.successor);
  assert.equal(host.threads.size,2);
});

test('role generation refuses an unconfirmed successor after lost start', async t => {
  const {host, native, registry, deliver} = await workflowResultFixture(t);
  native.status = 'idle';
  const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--json'];
  const {confirm} = JSON.parse((await run(args, 'reset')).out);
  const record = JSON.parse(fs.readFileSync(registry));
  fs.writeFileSync(registry, JSON.stringify({...record, generationChange:{confirm}}));
  const attempt = await run([...args,'--confirm',confirm], 'reset');
  assert.notEqual(attempt.code, 0);
  assert.equal(JSON.parse(attempt.out).state, 'transition-pending');
  assert.notEqual((await deliver('held')).code, 0);
  assert.equal(host.threads.size, 1);
});

test('workflow result read distinguishes native evidence from delivery', async t => {
  let loseReply = false;
  const {host, native, thread, registry, deliver, read} = await workflowResultFixture(t, {
    onTurnStart: send => loseReply ? send({turn: {}}) : send(),
  });
  const id = 'result-fixture.a1';
  const sent = await deliver(id, '--expect-result');
  assert.equal(sent.code, 0, sent.err);
  const turn = JSON.parse(sent.out).turn;
  const snapshot = fs.readFileSync(registry);
  const requestIndex = host.requests.length;
  const observation = async (state, reason) => {
    const result = await read(id);
    assert.deepEqual([result.state, result.thread, result.turn], ['delivered', thread, turn]);
    assert.deepEqual(result.resultObservation, {state, reason});
  };

  native.turns = [{id: turn, status: 'inProgress'}];
  await observation('pending', 'turn-in-progress');
  native.turns = [{id: turn, status: 'failed'}];
  await observation('unavailable', 'turn-failed');
  native.turns = [{id: turn, status: 'completed'}];
  native.items = [];
  await observation('unavailable', 'no-valid-final-result');
  const final = {type: 'agentMessage', phase: 'final_answer', text: JSON.stringify({attemptId: id, result: 'Verified fixture'})};
  native.items = [{turnId: turn, item: {...final, phase: 'commentary'}}];
  await observation('unavailable', 'no-valid-final-result');
  native.items = [{turnId: turn, item: final}];
  const available = await read(id);
  assert.deepEqual(available, {role: 'reviewer-worker', record: id, state: 'delivered', thread, turn,
    resultObservation: {state: 'available', text: 'Verified fixture'}});
  assert.deepEqual(await read(id), available);
  assert.deepEqual(fs.readFileSync(registry), snapshot);
  assert.ok(host.requests.slice(requestIndex).every(({method}) =>
    ['initialize', 'initialized', 'thread/read', 'thread/turns/list', 'thread/items/list'].includes(method)));

  loseReply = true;
  const pending = 'result-fixture.unknown';
  assert.match((await deliver(pending, '--expect-result')).err, /no turn identity/);
  const pendingReceipt = await read(pending);
  assert.deepEqual([pendingReceipt.state, pendingReceipt.thread, pendingReceipt.turn], ['unknown', thread, null]);
  assert.deepEqual(pendingReceipt.resultObservation, {state: 'unknown', reason: 'submission-unknown'});
  fs.unlinkSync(host.sock);
  await observation('unknown', 'observation-unavailable');
});

test('portable workflow result presents the same evidence on either adapter', async t => {
  const {host, native, registry, deliver} = await workflowResultFixture(t);
  const id = 'portable.a1';
  const sent = await deliver(id, '--expect-result');
  assert.equal(sent.code, 0, sent.err);
  const turn = JSON.parse(sent.out).turn;
  const role = 'reviewer-worker';
  const before = fs.readFileSync(registry);
  const requestIndex = host.requests.length;
  const read = async (repo = host.dir, record = id, flags = []) => {
    const result = await run(['result', '--repo', repo, '--role', role,
      '--record', record, '--json', ...flags], 'workflow');
    assert.equal(result.code, 0, 'portable workflow result command: ' + result.err);
    const observed = JSON.parse(result.out);
    assert.equal(observed.record, record);
    assert.equal(observed.role, role);
    return observed;
  };
  const available = {record: id, role, delivery: {state: 'acknowledged'},
    execution: {state: 'completed'}, result: {state: 'available', text: 'Verified fixture'}};

  native.turns = [{id: turn, status: 'inProgress'}];
  assert.equal((await read()).execution.state, 'running');
  native.turns = [{id: turn, status: 'completed'}];
  native.items = [];
  const empty = await read();
  assert.equal(empty.execution.state, 'completed');
  assert.deepEqual(empty.result, {state: 'unavailable', reason: 'no-valid-final-result'});
  native.items = [{turnId: turn, item: {type: 'agentMessage', phase: 'final_answer',
    text: JSON.stringify({attemptId: id, result: 'Verified fixture'})}}];
  assert.deepEqual(await read(), available);
  assert.deepEqual(await read(), available);
  native.turns = [{id: turn, status: 'failed', error: {codexErrorInfo: 'usageLimitExceeded'}}];
  async function checkAdvice(repo, observation) {
    const result = await run(['result', '--repo', repo, '--role', role, '--record', id], 'workflow');
    assert.equal(result.code, 0, result.err);
    for (const value of [role, id, observation.execution.reason, observation.result.reason,
      'original receipt', 'external effects'].filter(Boolean)) {
      assert.ok(result.out.includes(value), `missing ${value}: ${result.out}`);
    }
  }
  const limited = await read();
  await checkAdvice(host.dir, limited);
  assert.deepEqual(limited.delivery, {state: 'acknowledged'});
  assert.deepEqual(limited.execution, {state: 'blocked', reason: 'resource-exhausted'});
  assert.equal(limited.result.state, 'unavailable');

  native.turns = [{id: turn, status: 'failed', error: {codexErrorInfo: 'modelNotFound'}}];
  const unavailableModel = await read();
  await checkAdvice(host.dir, unavailableModel);
  assert.deepEqual(unavailableModel.delivery, {state: 'acknowledged'});
  assert.deepEqual(unavailableModel.execution, {state: 'failed', reason: 'model-unavailable'},
    'native model unavailability');
  assert.deepEqual(unavailableModel.result, {state: 'unavailable', reason: 'turn-failed'});
  assert.deepEqual(await read(), unavailableModel);

  native.turns = [{id: turn, status: 'failed', error: {message: 'Model not found'}}];
  assert.deepEqual((await read()).execution, {state: 'failed', reason: 'failed'});
  native.turns = [{id: turn, status: 'failed',
    error: {codexErrorInfo: {responseTooManyFailedAttempts: {httpStatusCode: 429}}}}];
  assert.deepEqual((await read()).execution, {state: 'failed', reason: 'failed'});

  const conflicting = path.join(path.dirname(path.dirname(registry)), 'agy-roles', role + '.json');
  fs.mkdirSync(path.dirname(conflicting));
  fs.writeFileSync(conflicting, '{}');
  const beforeConflict = host.requests.length;
  const conflict = await read();
  assert.deepEqual(conflict.result, {state: 'unknown', reason: 'ownership-conflict'});
  assert.equal(host.requests.length, beforeConflict);
  assert.equal(fs.readFileSync(conflicting, 'utf8'), '{}');
  fs.unlinkSync(conflicting);

  const absent = await read(host.dir, 'portable.absent');
  assert.deepEqual(absent.delivery, {state: 'unobserved'});
  assert.equal(absent.result.state, 'unavailable');
  assert.equal(host.requests.length, beforeConflict);
  fs.unlinkSync(host.sock);
  const offline = await read();
  await checkAdvice(host.dir, offline);
  assert.deepEqual(offline.delivery, {state: 'acknowledged'});
  assert.deepEqual(offline.execution, {state: 'unknown'});
  assert.equal(offline.result.state, 'unknown');
  assert.deepEqual(fs.readFileSync(registry), before);
  assert.ok(host.requests.slice(requestIndex).every(({method}) =>
    ['initialize', 'initialized', 'thread/read', 'thread/turns/list', 'thread/items/list'].includes(method)));

  const agy = fs.mkdtempSync(path.join(os.tmpdir(), 'keel-portable-agy-'));
  t.after(() => fs.rmSync(agy, {recursive: true, force: true}));
  require('node:child_process').execFileSync('git', ['init', '-q', agy]);
  const where = require('../src/core/role-state').requireLocation(agy);
  const saved = path.join(where.root, 'agy-roles', role + '.json');
  fs.mkdirSync(path.dirname(saved), {recursive: true});
  fs.writeFileSync(path.join(where.root, 'roles.json'), JSON.stringify({[where.worktree]: role}));
  const claim = {record: id, sessionId: 'original-igy-session', expectResult: true};
  const save = state => {
    const contents = JSON.stringify({state: 'managed', role, worktree: where.worktree,
      sessionId: 'current-agy-session', deliveries: {[id]: {...claim, ...state}}});
    fs.writeFileSync(saved, contents);
    return contents;
  };
  const agyBefore = save({state: 'delivered', result: 'Verified fixture'});
  assert.deepEqual(await read(agy), available);
  assert.deepEqual(await read(agy), available);
  assert.equal(fs.readFileSync(saved, 'utf8'), agyBefore);
  assert.deepEqual(await read(agy, id, ['--observe']), {...available, backgroundTerminals: 'unknown', approval: 'unknown'});
  save({state: 'delivered'});
  assert.deepEqual(await read(agy), empty);
  save({state: 'permission-blocked', permissionRequests: [{toolCall: 'fixture'}]});
  const denied = await read(agy);
  assert.deepEqual(denied.delivery, {state: 'acknowledged'});
  assert.deepEqual(denied.execution, {state: 'blocked', reason: 'permission-blocked'});
  assert.deepEqual(denied.result, {state: 'unavailable', reason: 'permission-blocked'});
  const pending = save({state: 'pending'});
  const uncertain = await read(agy);
  await checkAdvice(agy, uncertain);
  assert.deepEqual(uncertain.delivery, {state: 'unknown'});
  assert.deepEqual(uncertain.execution, {state: 'unknown'});
  assert.deepEqual(uncertain.result, {state: 'unknown', reason: 'submission-unknown'});
  assert.equal(fs.readFileSync(saved, 'utf8'), pending);
});

test('portable approval and background observations preserve original workflow evidence', async t => {
  const {host, native, registry, deliver} = await workflowResultFixture(t);
  const record = 'background.a1';
  const role = 'reviewer-worker';
  const sent = await deliver(record, '--expect-result');
  assert.equal(sent.code, 0, sent.err);
  const delivery = JSON.parse(sent.out);
  native.turns = [{id: delivery.turn, status: 'completed'}];
  const result = {state: 'available', text: 'Verified fixture'};
  native.items = [{turnId: delivery.turn, item: {type: 'agentMessage', phase: 'final_answer',
    text: JSON.stringify({attemptId: record, result: result.text})}}];
  const available = {record, role, delivery: {state: 'acknowledged'}, execution: {state: 'completed'}, result};
  const before = fs.readFileSync(registry);
  const requestIndex = host.requests.length;
  const read = async (observe = true) => {
    const queried = await run(['result', '--repo', host.dir, '--role', role, '--record', record, '--json',
      ...(observe ? ['--observe'] : [])], 'workflow');
    assert.equal(queried.code, 0, 'portable background observation: ' + queried.err);
    return JSON.parse(queried.out);
  };

  native.status = 'active';
  native.activeFlags = ['waitingOnApproval'];
  native.turns = [{id: delivery.turn, status: 'inProgress'}];
  const waiting = await read();
  assert.equal(waiting.approval, 'waiting', 'portable approval observation');
  assert.deepEqual(waiting.execution, {state: 'running'});
  assert.deepEqual(waiting.result, {state: 'pending', reason: 'turn-in-progress'});
  assert.equal((await read(false)).approval, undefined);
  native.activeFlags = ['waitingOnUserInput'];
  assert.equal((await read()).approval, 'none-observed');
  delete native.activeFlags;
  assert.equal((await read()).approval, 'unknown');

  native.activeFlags = ['waitingOnApproval'];
  native.turns = [{id: 'newer-turn', status: 'inProgress'}, {id: delivery.turn, status: 'completed'}];
  native.backgroundTerminals = {data: [{id: 'fixture-bg'}], nextCursor: 'another-page'};
  const defaultReadAt = host.requests.length;
  assert.deepEqual(await read(false), available);
  assert.ok(!host.requests.slice(defaultReadAt).some(({method}) => method === 'thread/backgroundTerminals/list'));
  const observedAt = host.requests.length;
  assert.deepEqual(await read(), {...available, backgroundTerminals: 'present', approval: 'unknown'});
  const calls = host.requests.slice(observedAt).filter(({method}) => method === 'thread/backgroundTerminals/list');
  assert.deepEqual(calls.map(({params}) => params), [{threadId: native.id, limit: 1}]);

  native.backgroundTerminals = {data: [], nextCursor: null};
  assert.deepEqual(await read(), {...available, backgroundTerminals: 'none-observed', approval: 'unknown'});
  native.backgroundTerminals.nextCursor = 'another-page';
  assert.deepEqual(await read(), {...available, backgroundTerminals: 'unknown', approval: 'unknown'});
  native.backgroundError = true;
  assert.deepEqual(await read(), {...available, backgroundTerminals: 'unknown', approval: 'unknown'});
  assert.deepEqual(fs.readFileSync(registry), before);

  native.backgroundError = false;
  native.backgroundTerminals = {data: [{id: 'fixture-bg'}], nextCursor: null};
  native.onBackgroundTerminals = () => {
    fs.writeFileSync(registry, JSON.stringify({...JSON.parse(before), handover: {fixture: true}}));
  };
  const drift = await read();
  assert.equal(drift.backgroundTerminals, 'unknown');
  assert.equal(drift.approval, 'unknown');
  assert.deepEqual(drift.result, {state: 'unknown', reason: 'ownership-unverified'});
  fs.writeFileSync(registry, before);
  fs.unlinkSync(host.sock);
  const offline = await read();
  assert.equal(offline.backgroundTerminals, 'unknown');
  assert.equal(offline.approval, 'unknown');
  assert.deepEqual(fs.readFileSync(registry), before);
  assert.ok(host.requests.slice(requestIndex).every(({method}) =>
    ['initialize', 'initialized', 'thread/read', 'thread/turns/list', 'thread/items/list',
      'thread/backgroundTerminals/list'].includes(method)));
});

test('portable workflow delivery uses the managed Codex role and original claim', async t => {
  let loseReply = false;
  const {host, native, registry} = await workflowResultFixture(t, {
    onTurnStart: send => loseReply ? send({turn: {}}) : send(),
  });
  const id = 'portable-dispatch.a1';
  const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--json'];
  const submit = async (record = id) => {
    const call = await run(['deliver', ...args, '--record', record, '--text', 'Review once'], 'workflow');
    assert.equal(call.code, 0, 'portable workflow delivery: ' + call.err);
    const result = JSON.parse(call.out);
    assert.equal(result.record, record);
    assert.equal(result.role, 'reviewer-worker');
    return result.submission;
  };
  const turns = () => host.requests.filter(({method}) => method === 'turn/start');
  native.status = 'active';
  assert.deepEqual(await submit(), {state: 'waiting'});
  assert.equal(turns().length, 0);
  native.status = 'idle';
  assert.deepEqual(await submit(), {state: 'acknowledged'});
  assert.deepEqual(await submit(), {state: 'acknowledged'});
  assert.equal(turns().length, 1);
  const git = (...args) => require('node:child_process').execFileSync('git', ['-C', host.dir, ...args]);
  git('-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'fixture', '--allow-empty');
  const shared = path.join(host.dir, 'shared');
  git('worktree', 'add', '-q', '--detach', shared);
  const target = ['--repo', shared, '--role', 'reviewer-worker'];
  const share = await run(['--repo', shared, '--share', 'reviewer-worker'], 'role');
  assert.equal(share.code, 0, share.err);
  const saved = fs.readFileSync(registry);
  for (const attempt of [await run(target, 'start'),
      await run(['deliver', ...target, '--record', id, '--text', 'Review once'], 'workflow'),
      await run(['result', ...target, '--record', id], 'workflow')]) {
    assert.notEqual(attempt.code, 0);
    assert.match(attempt.err, /shared checkout/i);
  }
  assert.deepEqual(fs.readFileSync(registry), saved);
  assert.deepEqual(await submit(), {state: 'acknowledged'});
  assert.equal(turns().length, 1);
  assert.match(turns()[0].params.input[0].text, /"attemptId":"portable-dispatch.a1"/);
  assert.equal(turns()[0].params.approvalsReviewer, 'auto_review');
  const turn = 'reviewer-turn-1';
  native.turns = [{id: turn, status: 'completed'}];
  native.items = [{turnId: turn, item: {type: 'agentMessage', phase: 'final_answer',
    text: JSON.stringify({attemptId: id, result: 'Verified once'})}}];
  const observation = await run(['result', ...args, '--record', id], 'workflow');
  assert.equal(observation.code, 0, observation.err);
  assert.deepEqual(JSON.parse(observation.out).result, {state: 'available', text: 'Verified once'});

  loseReply = true;
  assert.deepEqual(await submit('uncertain.a1'), {state: 'unknown', reason: 'submission-unverified'});
  const reserved = fs.readFileSync(registry);
  assert.deepEqual(await submit('uncertain.a1'), {state: 'unknown', reason: 'submission-unverified'});
  assert.deepEqual(fs.readFileSync(registry), reserved);
  assert.equal(turns().length, 2);

  const competing = path.join(path.dirname(path.dirname(registry)), 'agy-roles', 'reviewer-worker.json');
  fs.mkdirSync(path.dirname(competing));
  fs.writeFileSync(competing, '{}');
  const calls = host.requests.length;
  assert.deepEqual(await submit('conflicting.a1'), {state: 'refused', reason: 'ownership-conflict'});
  assert.equal(host.requests.length, calls);
  assert.deepEqual(fs.readFileSync(registry), reserved);
  fs.unlinkSync(competing);
  fs.unlinkSync(host.sock);

  assert.deepEqual(await submit(), {state: 'acknowledged'}, 'offline workflow acknowledgement');
  assert.deepEqual(await submit('uncertain.a1'), {state: 'unknown', reason: 'submission-unverified'});
  assert.deepEqual(fs.readFileSync(registry), reserved);
  const key = crypto.createHash('sha256').update(id).digest('hex');
  const mutations = [
    ['plain', role => delete role.deliveries[key].workflowResultSource],
    ['qualified', role => { role.deliveries[key].workflow = {contract: 'keel-codex-workflow/v1'}; }],
    ['stale endpoint', role => { role.endpointMigrations = [{}]; }],
    ['malformed', role => { role.deliveries[key] = null; }],
  ];
  for (const [label, mutate] of mutations) {
    const changed = JSON.parse(reserved);
    mutate(changed);
    fs.writeFileSync(registry, JSON.stringify(changed));
    const before = fs.readFileSync(registry);
    assert.deepEqual(await submit(), {state: 'unknown', reason: 'submission-unverified'}, label);
    assert.deepEqual(fs.readFileSync(registry), before, label);
  }
  assert.equal(host.requests.length, calls);
});

test('pending native acknowledgement recovery uses the unique starting message', async t => {
  const items = new Map();
  const {host, native, registry} = await workflowResultFixture(t, {
    userAgent: () => 'keel/0.175.0 (isolated fixture)',
    onTurnStart: send => send({turn: {}}),
    onFinalItems: (send, {turnId, sortDirection}) => {
      const history = items.get(turnId) ?? [];
      send({data: (sortDirection === 'desc' ? history.toReversed() : history).slice(0, 1), nextCursor: null});
    },
  });
  const attempt = 'receive-ack.a1';
  const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--record', attempt, '--json'];
  const invoke = async (...command) => {
    const result = await run([...command, ...args], 'workflow');
    assert.equal(result.code, 0, result.err);
    return JSON.parse(result.out);
  };
  const submit = (text = 'Inspect evidence') => invoke('deliver', '--text', text);
  const read = () => invoke('result');
  const unknown = {state: 'unknown', reason: 'submission-unverified'};
  assert.deepEqual((await submit()).submission, unknown);
  const pending = fs.readFileSync(registry);
  const originalRequest = host.requests.find(({method}) => method === 'turn/start').params;
  const original = {id: 'reviewer-turn-1', status: 'completed'};
  const other = {id: 'later-turn', status: 'completed'};
  native.turns = [other, original];
  const userMessage = {type: 'userMessage', clientId: originalRequest.clientUserMessageId, content: originalRequest.input};
  const answer = {type: 'agentMessage', phase: 'final_answer', text: JSON.stringify({attemptId: attempt, result: 'Original result'})};
  const row = (turn, item) => ({turnId: turn.id, item});
  items.set(original.id, [row(original, userMessage), row(original, answer)]);
  items.set(other.id, [row(other, {...userMessage, clientId: 'another-message'})]);

  assert.deepEqual((await read()).result, {state: 'available', text: 'Original result'},
    'native acknowledgement could not be recovered');
  assert.deepEqual(fs.readFileSync(registry), pending);
  assert.deepEqual((await submit('Different text')).submission, unknown);
  items.set(other.id, [row(other, userMessage)]);
  assert.deepEqual((await read()).delivery, {state: 'unknown'});
  assert.deepEqual((await submit()).submission, unknown);
  items.set(other.id, [row(other, {...userMessage, clientId: 'another-message'})]);
  items.set(original.id, [row(original, {...userMessage, content: [{type: 'text', text: 'Different input'}]})]);
  assert.deepEqual((await read()).delivery, {state: 'unknown'});
  assert.deepEqual((await submit()).submission, unknown);
  assert.deepEqual(fs.readFileSync(registry), pending);

  items.set(original.id, [row(original, {...userMessage, clientId: 'other-start'}), row(original, userMessage)]);
  assert.deepEqual((await read()).delivery, {state: 'unknown'});
  assert.deepEqual((await submit()).submission, unknown);
  assert.deepEqual(fs.readFileSync(registry), pending);

  items.set(original.id, [row(original, userMessage), row(original, answer)]);
  const from = host.requests.length;
  assert.deepEqual((await submit()).submission, {state: 'acknowledged'});
  assert.ok(host.requests.slice(from).every(({method}) =>
    ['initialize', 'initialized', 'thread/read', 'thread/turns/list', 'thread/items/list'].includes(method)));
  assert.equal(host.requests.filter(({method}) => method === 'turn/start').length, 1);
  const recovered = fs.readFileSync(registry);
  fs.unlinkSync(host.sock);
  assert.deepEqual((await submit()).submission, {state: 'acknowledged'});
  assert.deepEqual(fs.readFileSync(registry), recovered);
});

test('workflow result ownership remains verified until text is returned', {timeout: 12000}, async t => {
  let holdFinal;
  const {host, native, thread, registry, deliver, read} = await workflowResultFixture(t, {
    onFinalItems: send => holdFinal ? holdFinal(send) : send(),
  });
  const id = 'ownership.a1';
  const optedIn = await deliver(id, '--expect-result');
  assert.equal(optedIn.code, 0, optedIn.err);
  const turn = JSON.parse(optedIn.out).turn;
  assert.equal((await deliver('plain.a1')).code, 0);
  const store = require('../src/core/role-state');
  const where = store.requireLocation(host.dir);
  const former = 'legacy-review';
  const legacyFile = historicRecord(where, former);
  const legacy = await deliver(former);
  assert.equal(legacy.code, 0, legacy.err);
  const requestIndex = host.requests.length;
  const snapshot = fs.readFileSync(registry);
  const history = fs.readFileSync(legacyFile);
  const verifyUnavailable = async (id, reason) => {
    assert.deepEqual((await read(id)).resultObservation, {state: 'unavailable', reason});
  };
  await verifyUnavailable('plain.a1', 'no-result-enabled-receipt');
  await verifyUnavailable(former, 'no-result-enabled-receipt');
  await verifyUnavailable('missing.a1', 'no-result-enabled-receipt');
  assert.equal(host.requests.length, requestIndex);

  const final = {type: 'agentMessage', phase: 'final_answer', text: JSON.stringify({attemptId: id, result: 'Private fixture'})};
  native.turns = [{id: turn, status: 'completed'}];
  native.items = [{turnId: 'another-turn', item: final}];
  await verifyUnavailable(id, 'no-valid-final-result');
  native.items = [{turnId: turn, item: {...final, text: JSON.stringify({attemptId: 'other.a1', result: 'Unrelated'})}}];
  await verifyUnavailable(id, 'no-valid-final-result');
  native.items = [{turnId: turn, item: final}];

  const competing = path.join(where.root, 'agy-roles', 'reviewer-worker.json');
  fs.mkdirSync(path.dirname(competing));
  fs.writeFileSync(competing, '{}');
  const verifyOwnershipUnknown = async () => {
    assert.deepEqual((await read(id)).resultObservation, {state: 'unknown', reason: 'ownership-unverified'});
  };
  const beforeConflict = host.requests.length;
  await verifyOwnershipUnknown();
  fs.unlinkSync(competing);
  const migrated = {...JSON.parse(snapshot), endpointMigrations: [{plan: 'new generation'}]};
  fs.writeFileSync(registry, JSON.stringify(migrated));
  await verifyOwnershipUnknown();
  assert.equal(host.requests.length, beforeConflict);
  fs.writeFileSync(registry, snapshot);

  const waitingAtFinal = new Promise(resolve => { holdFinal = resolve; });
  const inflight = read(id);
  const send = await Promise.race([waitingAtFinal, inflight.then(() => assert.fail('result arrived before final read'))]);
  fs.writeFileSync(registry, JSON.stringify(migrated));
  const whileChanged = fs.readFileSync(registry);
  send();
  const outcome = await inflight;
  assert.deepEqual([outcome.thread, outcome.turn], [thread, turn]);
  assert.deepEqual(outcome.resultObservation, {state: 'unknown', reason: 'ownership-unverified'});
  assert.deepEqual(fs.readFileSync(registry), whileChanged);
  assert.deepEqual(fs.readFileSync(legacyFile), history);
  assert.equal(fs.existsSync(path.join(where.root, 'cursors')), false);
  assert.ok(host.requests.slice(requestIndex).every(({method}) =>
    ['initialize', 'initialized', 'thread/read', 'thread/turns/list', 'thread/items/list'].includes(method)));
});

test('long native history can resume the original managed role and deduplicate delivery',async () => {
  const h = await reviewerHost();
  try {
    const started = await run(h.args(),'start');
    const original = JSON.parse(started.out).thread;
    const native = h.threads.get(original);
    native.longHistory = true;
    native.loaded = false;
    const args = ['--repo',h.dir,'--role','reviewer-worker','--record','large-history-card','--text','Review','--json'];
    const first = await run(args,'deliver');
    assert.equal(first.code,0,first.err);
    const again = await run(args,'deliver');
    assert.equal(again.code,0,again.err);
    assert.equal(JSON.parse(again.out).turn,JSON.parse(first.out).turn);
    assert.equal(h.requests.filter(r=>r.method==='turn/start').length,1);
    assert.equal(h.threads.size,1);
    assert.equal(h.requests.find(r=>r.method==='thread/resume').params.threadId,original);
    assert.deepEqual(h.turnReviewers,['auto_review']);
    native.cwd = '/old-worktree';
    native.loaded = false;
    const recovered = await run(['--repo',h.dir,'--role','reviewer-worker','--json'],'recover');
    assert.equal(recovered.code,0,recovered.err);
    assert.equal(JSON.parse(recovered.out).thread,original);
    assert.equal(native.cwd,h.dir);
    assert.equal(h.requests.filter(r=>r.method==='turn/start').length,1);
  } finally { await h.close(); }
});

test('explicit thread reviewer persists before managed success without a model turn',async()=>{
 const h=await reviewerHost();try{
  const r=await run(h.args(),'start');assert.equal(r.code,0,r.err);
  const entry=JSON.parse(r.out);assert.equal(entry.approvalsReviewer,'auto_review');
  assert.equal(h.threads.get(entry.thread).savedReviewer,'auto_review');
  assert.equal(h.requests.filter(x=>x.method==='turn/start').length,0);
  const init=h.requests.find(x=>x.method==='initialize');assert.equal(init.params.capabilities.experimentalApi,true);
  assert.ok(h.requests.findIndex(x=>x.method==='thread/settings/update')>h.requests.findIndex(x=>x.method==='thread/start'));
 }finally{await h.close();}
});


test('explicit thread reviewer controls cold delivery after native policy drift',async()=>{
 const h=await reviewerHost();try{
  const r=await run(h.args(),'start');assert.equal(r.code,0,r.err);
  const id=JSON.parse(r.out).thread;h.threads.get(id).savedReviewer='user';h.threads.get(id).loaded=false;
  const delivered=await run(['--repo',h.dir,'--role','reviewer-worker','--record','reviewer-delivery','--text','explicit policy work','--json'],'deliver');
  assert.equal(delivered.code,0,delivered.err);assert.deepEqual(h.turnReviewers,['auto_review']);
  assert.equal(h.requests.filter(x=>x.method==='thread/start').length,1,'cold delivery retains original id');
 }finally{await h.close();}
});

test('explicit thread reviewer persists on handover successor',async()=>{
 const h=await reviewerHost();try{
  const r=await run(h.args(),'start');assert.equal(r.code,0,r.err);
  const original=JSON.parse(r.out).thread;h.threads.get(original).loaded=true;
  const handed=await run(['--repo',h.dir,'--role','reviewer-worker','--note','retained authority','--json'],'handover');
  assert.equal(handed.code,0,handed.err);const next=JSON.parse(handed.out).thread;
  assert.notEqual(next,original);assert.equal(h.threads.get(next).savedReviewer,'auto_review');
  const role=JSON.parse(fs.readFileSync(path.join(h.dir,'.git/keel-chat/codex-roles/reviewer-worker.json')));
  assert.equal(role.approvalsReviewer,'auto_review');assert.equal(role.history[0].thread,original);
  assert.equal(h.requests.filter(x=>x.method==='turn/start').length,0);
 }finally{await h.close();}
});

test('explicit thread reviewer rejects native policy mismatch without losing id',async()=>{
 const h=await reviewerHost();try{
  h.mismatch();const r=await run(h.args(),'start');assert.notEqual(r.code,0,'policy mismatch must not report managed success');
  assert.match(r.err,/reviewer mismatch/);
  const role=JSON.parse(fs.readFileSync(path.join(h.dir,'.git/keel-chat/codex-roles/reviewer-worker.json')));
  assert.equal(role.state,'creation-pending');assert.equal(role.thread,'reviewer-1');
  const retry=await run(h.args(),'start');assert.notEqual(retry.code,0);
  assert.equal(h.requests.filter(x=>x.method==='thread/start').length,1);
  assert.equal(h.requests.filter(x=>x.method==='turn/start').length,0);
 }finally{await h.close();}
});

test('explicit user reviewer and invalid start flags leave native boundaries intact',async()=>{
 const h=await reviewerHost();try{
  for(const [action,args,message]of [['start',h.args('never'),/must be user or auto_review/],['status',h.args(),/only accepted by start/],['deliver',h.args(),/only accepted by start/]]){
   const r=await run(args,action);assert.notEqual(r.code,0);assert.match(r.err,message);
  }
  assert.equal(h.requests.length,0,'invalid flag/action must reach no native RPC');
  const r=await run(h.args('user'),'start');assert.equal(r.code,0,r.err);
  assert.equal(h.threads.get(JSON.parse(r.out).thread).savedReviewer,'user');
  assert.equal(h.requests.find(x=>x.method==='thread/start').params.sandbox,'workspace-write');
  assert.equal(h.requests.find(x=>x.method==='thread/start').params.approvalPolicy,'on-request');
 }finally{await h.close();}
});

test('explicit thread reviewer persistence failure retains pending creation identity',async()=>{
 const h=await reviewerHost();try{
  h.rejectPersistence();const r=await run(h.args(),'start');assert.notEqual(r.code,0);assert.match(r.err,/native reviewer persistence rejected/);
  const role=JSON.parse(fs.readFileSync(path.join(h.dir,'.git/keel-chat/codex-roles/reviewer-worker.json')));
  assert.equal(role.state,'creation-pending');assert.equal(role.thread,'reviewer-1');
  assert.equal((await run(h.args(),'start')).code,1);assert.equal(h.threads.size,1);
  assert.equal(h.requests.filter(x=>x.method==='turn/start').length,0);
 }finally{await h.close();}
});

test('explicit thread reviewer successor persistence failure keeps old and pending ids',async()=>{
 const h=await reviewerHost();try{
  const r=await run(h.args(),'start');assert.equal(r.code,0,r.err);const original=JSON.parse(r.out).thread;
  h.threads.get(original).loaded=true;h.rejectPersistence();
  const args=['--repo',h.dir,'--role','reviewer-worker','--note','keep pending successor','--json'];
  const handed=await run(args,'handover');assert.notEqual(handed.code,0);assert.match(handed.err,/native reviewer persistence rejected/);
  const role=JSON.parse(fs.readFileSync(path.join(h.dir,'.git/keel-chat/codex-roles/reviewer-worker.json')));
  assert.equal(role.thread,original);assert.equal(role.handover.thread,'reviewer-2');assert.equal(role.approvalsReviewer,'auto_review');
  h.threads.get(original).loaded=true;assert.notEqual((await run(args,'handover')).code,0);
  assert.equal(h.threads.size,2);assert.equal(h.requests.filter(x=>x.method==='turn/start').length,0);
 }finally{await h.close();}
});

test('explicit thread reviewer mismatch on resume starts no delivery',async()=>{
 const h=await reviewerHost();try{
  const r=await run(h.args(),'start');assert.equal(r.code,0,r.err);h.mismatch();
  const delivered=await run(['--repo',h.dir,'--role','reviewer-worker','--record','not-started','--text','policy mismatch','--json'],'deliver');
  assert.notEqual(delivered.code,0);assert.match(delivered.err,/reviewer mismatch/);
  assert.equal(h.requests.filter(x=>x.method==='turn/start').length,0);assert.equal(h.threads.size,1);
 }finally{await h.close();}
});


test('explicit thread reviewer remains declared when creation response is unknown',async()=>{
 const h=await reviewerHost();try{
  h.dropStartReply();const r=await run([...h.args(),'--timeout','300'],'start');assert.notEqual(r.code,0);assert.match(r.err,/thread\/start timeout/);
  const role=JSON.parse(fs.readFileSync(path.join(h.dir,'.git/keel-chat/codex-roles/reviewer-worker.json')));
  assert.equal(role.state,'creation-pending');assert.equal(role.approvalsReviewer,'auto_review');assert.equal(role.thread,undefined);
  assert.notEqual((await run(h.args(),'start')).code,0);assert.equal(h.threads.size,1);
 }finally{await h.close();}
});


test('recover restores original owned cwd without rewriting role claims or starting work',async()=>{
 const h=await reviewerHost();try{
  const started=await run(h.args(),'start');assert.equal(started.code,0,started.err);const id=JSON.parse(started.out).thread;
  const delivered=await run(['--repo',h.dir,'--role','reviewer-worker','--record','prior-claim','--text','prior work','--json'],'deliver');assert.equal(delivered.code,0,delivered.err);
  const file=path.join(h.dir,'.git/keel-chat/codex-roles/reviewer-worker.json'),before=fs.readFileSync(file);
  h.threads.get(id).cwd='/drifted-cwd';h.threads.get(id).loaded=false;
  const turnCount=h.requests.filter(x=>x.method==='turn/start').length;
  const result=await run(['--repo',h.dir,'--role','reviewer-worker','--json'],'recover');assert.equal(result.code,0,result.err);
  assert.equal(JSON.parse(result.out).state,'recovered');assert.equal(JSON.parse(result.out).thread,id);
  const resume=h.requests.filter(x=>x.method==='thread/resume').at(-1);
  assert.equal(resume.params.cwd,h.dir);assert.deepEqual(resume.params.runtimeWorkspaceRoots,[h.dir]);assert.equal(resume.params.threadId,id);
  assert.equal(resume.params.approvalsReviewer,'auto_review');assert.deepEqual(fs.readFileSync(file),before);
  assert.equal(h.requests.filter(x=>x.method==='turn/start').length,turnCount);assert.equal(h.requests.filter(x=>x.method==='thread/start').length,1);
 }finally{await h.close();}
});

test('legacy recover negotiates workspace roots support without adding a reviewer or changing claims',async()=>{
 const h=await reviewerHost();
 try {
  const args=['--repo',h.dir,'--role','reviewer-worker','--json'];
  const started=await run([...args,'--socket',h.sock],'start');
  assert.equal(started.code,0,started.err);
  const id=JSON.parse(started.out).thread;
  const delivered=await run([...args,'--record','prior-claim','--text','prior work'],'deliver');
  assert.equal(delivered.code,0,delivered.err);
  const file=path.join(h.dir,'.git/keel-chat/codex-roles/reviewer-worker.json');
  const before=fs.readFileSync(file);
  const record=JSON.parse(before);
  assert.equal(Object.hasOwn(record,'approvalsReviewer'),false);
  assert.equal(Object.hasOwn(record,'nativePolicy'),false);
  h.threads.get(id).cwd='/drifted-cwd';
  h.threads.get(id).loaded=false;
  const previous=h.requests.length;

  const result=await run(args,'recover');
  assert.equal(result.code,0,result.err);
  assert.equal(JSON.parse(result.out).thread,id);
  const recoveryRequests=h.requests.slice(previous);
  const resume=recoveryRequests.find(request=>request.method==='thread/resume');
  assert.equal(resume.params.cwd,h.dir);
  assert.deepEqual(resume.params.runtimeWorkspaceRoots,[h.dir]);
  assert.equal(Object.hasOwn(resume.params,'approvalsReviewer'),false);
  assert.deepEqual(fs.readFileSync(file),before);
  assert.equal(recoveryRequests.some(request=>['thread/start','turn/start'].includes(request.method)),false);
 } finally {await h.close();}
});

test('recover refuses unsafe native and role boundaries without changing records',async()=>{
 const h=await reviewerHost();try{
  const started=await run(h.args(),'start');assert.equal(started.code,0,started.err);const id=JSON.parse(started.out).thread,t=h.threads.get(id);
  const file=path.join(h.dir,'.git/keel-chat/codex-roles/reviewer-worker.json'),before=fs.readFileSync(file);
  const args=['--repo',h.dir,'--role','reviewer-worker','--json'];
  t.cwd='/drifted-cwd';t.status='active';let count=h.requests.filter(x=>x.method==='thread/resume').length;
  const busy=await run(args,'recover');assert.equal(busy.code,0,busy.err);assert.equal(JSON.parse(busy.out).state,'waiting');assert.equal(h.requests.filter(x=>x.method==='thread/resume').length,count);
  t.status='idle';t.id='foreign-thread';const wrongId=await run(args,'recover');assert.notEqual(wrongId.code,0);assert.match(wrongId.err,/identity/);assert.equal(h.requests.filter(x=>x.method==='thread/resume').length,count);t.id=id;
  t.status='unknown';const unknown=await run(args,'recover');assert.notEqual(unknown.code,0);assert.match(unknown.err,/state/);assert.equal(h.requests.filter(x=>x.method==='thread/resume').length,count);
  t.status='idle';t.resumeError='already has an active writer';const writer=await run(args,'recover');assert.notEqual(writer.code,0);assert.match(writer.err,/active writer/);delete t.resumeError;
  t.wrongResumeCwd=true;const mismatch=await run(args,'recover');assert.notEqual(mismatch.code,0);assert.match(mismatch.err,/identity/);delete t.wrongResumeCwd;
  h.mismatch();const policy=await run(args,'recover');assert.notEqual(policy.code,0);assert.match(policy.err,/reviewer mismatch/);
  count=h.requests.length;const endpoint=await run([...args,'--socket',path.join(h.dir,'wrong.sock')],'recover');assert.notEqual(endpoint.code,0);assert.match(endpoint.err,/endpoint mismatch/);assert.equal(h.requests.length,count);
  const unowned=await run(['--repo',h.dir,'--role','unowned','--json'],'recover');assert.notEqual(unowned.code,0);assert.equal(h.requests.length,count);
  const noRole=await run(['--repo',h.dir,'--json'],'recover');assert.notEqual(noRole.code,0);assert.equal(h.requests.length,count);
  assert.deepEqual(fs.readFileSync(file),before);assert.equal(h.requests.filter(x=>x.method==='thread/start').length,1);assert.equal(h.requests.filter(x=>x.method==='turn/start').length,0);
 }finally{await h.close();}
});

test('workflow E1 binds original attempts and opens the exact turn without input', {timeout: 20000}, async t => {
  let hostVersion = '0.173.0';
  let loseReply = false;
  let itemPages;
  const host = await reviewerHost({
    userAgent: () => `keel/${hostVersion} (Ubuntu 22.4.0; x86_64) unknown (keel; 1)`,
    onTurnStart: send => loseReply ? send({turn: {}}) : send(),
    onFinalItems: (send, params) => itemPages ? send(itemPages(params)) : send(),
  });
  t.after(() => host.close());
  const args = ['--repo', host.dir, '--role', 'reviewer-worker', '--json'];
  const cmd = (action, ...flags) => run([...args, ...flags], action);
  const data = async (action, ...flags) => {
    const response = await cmd(action, ...flags);
    assert.equal(response.code, 0, response.err);
    return JSON.parse(response.out);
  };
  const refuse = async (pattern, action, ...flags) => {
    const response = await cmd(action, ...flags);
    assert.equal(response.code, 1, response.out);
    assert.match(response.err, pattern);
  };

  const store = require('../src/core/role-state');
  const where = store.requireLocation(host.dir);
  store.setRole(where, 'reviewer-worker');
  const id = 'same-host-original';
  const native = {id, cwd: host.dir, loaded: true, reviewer: 'user', savedReviewer: 'user'};
  host.threads.set(id, native);
  const plan = await data('inspect-registration', '--thread', id, '--socket', host.sock, '--authority', 'fixture-approval');
  const planFile = path.join(host.dir, 'plan.json');
  fs.writeFileSync(planFile, JSON.stringify(plan));
  assert.equal((await run(['--plan', planFile, '--json'], 'register')).code, 0);

  const contract = 'keel-codex-workflow/v1';
  const request = 'a'.repeat(64);
  const cap = await data('capabilities');
  assert.equal(cap.state, 'supported');
  assert.equal(cap.contract, contract);
  assert.equal(cap.hostVersion, hostVersion);
  assert.equal(cap.registration, plan.id);
  assert.deepEqual(cap.stopObservation, {state: 'unknown', reason: 'deployment-proof-required'});

  const delivery = (record, {wire = contract, digest = request, text = 'synthetic document', registration = plan.id} = {}) =>
    ['--record', record, '--text', text, '--expect-result', '--workflow-contract', wire,
      '--registration', registration, '--request-digest', digest];
  const countTurns = () => host.requests.filter(x => x.method === 'turn/start').length;
  await refuse(/unsupported workflow contract/, 'deliver', ...delivery('wrong-wire', {wire: 'keel-codex-workflow/v2'}));
  await refuse(/registration mismatch/, 'deliver', ...delivery('wrong-plan', {registration: 'c'.repeat(64)}));
  await refuse(/endpoint mismatch/, 'deliver', ...delivery('wrong-socket'), '--socket', path.join(host.dir, 'wrong.sock'));
  await refuse(/thread mismatch/, 'deliver', ...delivery('wrong-thread'), '--thread', 'other-thread');
  hostVersion = '0.172.0';
  assert.equal((await data('capabilities')).state, 'unsupported');
  await refuse(/unsupported Codex host/, 'deliver', ...delivery('wrong-host'));
  assert.equal(countTurns(), 0);
  assert.equal((await data('status', '--record', 'wrong-host')).state, 'unrecorded');
  hostVersion = '0.173.0';

  const record = 'original';
  const first = await data('deliver', ...delivery(record));
  assert.equal(first.state, 'delivered');
  assert.ok(first.turn);
  const receipt = await data('status', '--record', record, '--observe');
  assert.equal(receipt.thread, id);
  assert.equal(receipt.turn, first.turn);
  assert.equal(receipt.workflow.requestDigest, request);
  assert.deepEqual(receipt.stopObservation, cap.stopObservation);
  const beforeDuplicate = host.requests.length;
  assert.equal((await data('deliver', ...delivery(record))).turn, first.turn);
  assert.equal(host.requests.length, beforeDuplicate);
  await refuse(/workflow request conflict/, 'deliver', ...delivery(record, {digest: 'b'.repeat(64)}));
  await refuse(/workflow request conflict/, 'deliver', ...delivery(record, {text: 'changed exact prompt'}));

  const exact = {id: first.turn, status: 'completed', items: [{type: 'agentMessage', text: 'Only this turn'}]};
  native.turns = [{id: 'unrelated', status: 'completed', items: [{text: 'Unrelated'}]}, exact];
  native.items = [{turnId: first.turn, item: {type: 'agentMessage', phase: 'final_answer',
    text: JSON.stringify({attemptId: record, result: 'original report'})}}];
  const readStart = host.requests.length;
  const view = await data('view', '--record', record);
  assert.deepEqual(view.viewObservation, {state: 'available', turn: exact});
  assert.deepEqual((await data('result', '--record', record)).resultObservation, {state: 'available', text: 'original report'});
  assert.ok(host.requests.slice(readStart).every(x =>
    ['initialize', 'initialized', 'thread/read', 'thread/turns/list', 'thread/items/list'].includes(x.method)));
  await refuse(/view.*read-only/, 'view', '--record', record, '--text', 'new input after freeze');
  assert.equal(countTurns(), 1);

  const answer = native.items[0];
  const late = {turnId: first.turn, item: {type: 'commandExecution'}};
  const user = {turnId: first.turn, item: {type: 'userMessage'}};
  const cursors = [];
  itemPages = ({turnId, cursor}) => {
    assert.equal(turnId, first.turn);
    cursors.push(cursor);
    return cursor === 'tail' ? {data: [answer, user], nextCursor: null} : {data: [late], nextCursor: 'tail'};
  };
  const lateResult = await data('result', '--record', record);
  assert.deepEqual(lateResult.resultObservation, {state: 'available', text: 'original report'}, 'late E1 term hid the original answer');
  assert.deepEqual([lateResult.thread, lateResult.turn, lateResult.record], [id, first.turn, record]);
  assert.deepEqual(lateResult.stopObservation, cap.stopObservation);
  assert.deepEqual(cursors, [undefined, 'tail']);
  const badEnvelope = {turnId: first.turn, item: {...answer.item,
    text: JSON.stringify({attemptId: 'different-record', result: 'wrong answer'})}};
  for (const pages of [
    {data: [late, {turnId: 'other-turn', item: answer.item}], nextCursor: null},
    {data: [late, badEnvelope], nextCursor: null},
    {data: [late, user], nextCursor: null},
    {data: [{turnId: first.turn, item: {...answer.item, phase: 'commentary'}}], nextCursor: null},
    {data: [{turnId: first.turn, item: {...answer.item, text: JSON.stringify({attemptId: record, result: ' '})}}], nextCursor: null},
  ]) {
    itemPages = () => pages;
    const unavailable = await data('result', '--record', record);
    assert.deepEqual(unavailable.resultObservation, {state: 'unavailable', reason: 'no-valid-final-result'});
    assert.equal(unavailable.turn, first.turn);
  }
  itemPages = ({cursor}) => cursor ? {data: [badEnvelope], nextCursor: null} : {data: [answer], nextCursor: 'other-final'};
  assert.deepEqual((await data('result', '--record', record)).resultObservation,
    {state: 'unavailable', reason: 'no-valid-final-result'});
  itemPages = ({cursor}) => ({data: cursor ? [] : [answer], nextCursor: 'repeated'});
  assert.deepEqual((await data('result', '--record', record)).resultObservation,
    {state: 'unknown', reason: 'observation-unavailable'});
  assert.equal(countTurns(), 1);
  itemPages = undefined;

  const legacy = await data('deliver', '--record', 'legacy', '--text', 'ordinary', '--expect-result');
  assert.equal(legacy.state, 'delivered');
  native.turns.push({id: legacy.turn, status: 'completed'});
  itemPages = ({turnId, limit}) => {
    assert.equal(turnId, legacy.turn);
    assert.equal(limit, 1);
    return {data: [{turnId, item: {type: 'commandExecution'}}], nextCursor: 'older-answer'};
  };
  assert.deepEqual((await data('result', '--record', 'legacy')).resultObservation,
    {state: 'unavailable', reason: 'no-valid-final-result'});
  itemPages = undefined;
  await refuse(/workflow.*boundary/, 'deliver', ...delivery('legacy'));
  loseReply = true;
  await refuse(/no turn identity/, 'deliver', ...delivery('pending'));
  await refuse(/outcome unknown/, 'deliver', ...delivery('pending'));
  assert.equal((await data('status', '--record', 'pending')).state, 'unknown');
  assert.equal(countTurns(), 3);

  hostVersion = '0.173.1';
  assert.deepEqual((await data('result', '--record', record)).resultObservation,
    {state: 'unknown', reason: 'unsupported-host-version'});
  assert.equal((await data('view', '--record', record)).viewObservation.reason, 'unsupported-host-version');
  assert.equal((await data('status', '--record', record, '--observe')).observation.state, 'unknown');
  fs.unlinkSync(host.sock);
  assert.equal((await data('capabilities')).state, 'unknown');
  assert.equal((await data('view', '--record', record)).viewObservation.state, 'unknown');
  assert.equal((await data('status', '--record', record, '--observe')).turn, first.turn);
  assert.equal((await data('deliver', ...delivery(record))).state, 'already-delivered');
});
