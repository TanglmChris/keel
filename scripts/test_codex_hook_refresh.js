// Run only from test_codex_hook_lifecycle.py inside its private profile.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync, spawnSync} = require('node:child_process');
const {connect} = require('../src/core/codex-host');

async function test() {
  const home = process.env.CODEX_HOME;
  assert.equal(home, path.join(process.cwd(), 'profile'));
  assert.match(path.basename(process.cwd()), /^keel-hooks-/);
  const c = await connect(path.join(home, 'app-server-control/app-server-control.sock'));
  try {
    await c.call('initialize', {clientInfo:{name:'keel',version:'1'},capabilities:{experimentalApi:true}});
    c.notify('initialized');
    const {thread} = await c.call('thread/start', {cwd:process.cwd()});
    const hooks = async () => (await c.call('hooks/list', {threadId:thread.id})).data[0].hooks;
    assert.equal((await hooks()).length, 0);
    execFileSync('codex', ['plugin','add','keel-hooks@keel-marketplace']);
    const config = () => fs.readFileSync(path.join(home, 'config.toml'));
    const before = config();
    // Keep npm and marketplace network traffic out of the native daemon test.
    const helper = path.resolve('fixture-host');
    const version = require('../package.json').version;
    fs.writeFileSync(helper, `#!/bin/sh
case "$1 $2" in
  "plugin list") echo '{"installed":[{"name":"keel","marketplaceName":"keel-marketplace","marketplaceSource":{"sourceType":"git"},"version":"${version}"}]}' ;;
  "pack "*) touch "$4/test.tgz"; echo '[{"filename":"test.tgz"}]' ;;
  "root -g") echo "$HOME/modules" ;;
esac
`, {mode:0o755});
    fs.mkdirSync('modules/@christang/keel',{recursive:true});
    fs.writeFileSync('modules/@christang/keel/package.json', JSON.stringify({version}));
    const env = {...process.env, CODEX_THREAD_ID:thread.id, KEEL_UPDATE_NPM:helper,
      KEEL_UPDATE_CODEX:helper, KEEL_UPDATE_CLAUDE:path.resolve('missing-claude')};
    function run(...args) {
      return spawnSync('keel',args,{env,encoding:'utf8',timeout:20000});
    }
    const dry = run('--update','--dry-run');
    assert.equal(dry.status, 0, dry.stderr);
    assert.equal((await hooks()).length, 0);
    const update = run('--update');
    assert.equal(update.status,0,update.stdout + update.stderr);
    assert.match(update.stdout,/reloaded.*\/hooks/);
    assert.deepEqual((await hooks()).map(h=>h.trustStatus), ['untrusted','untrusted']);
    const repeat = run('codex','refresh-hooks');
    assert.match(repeat.stdout,/already current.*\/hooks/);
    assert.deepEqual(config(),before);
    env.CODEX_HOME = path.resolve('absent');
    const absent = run('codex','refresh-hooks');
    assert.notEqual(absent.status,0);
    assert.match(absent.stdout,/manual/);
    console.log('PASS: live hook refresh, dry run, idempotence, no trust edits and missing host');
  } finally { c.close(); }
}
test().catch(e=>{console.error(e);process.exitCode=1;});
