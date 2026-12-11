"use strict";

const fs = require("node:fs/promises");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");
const {execFile, spawn} = require("node:child_process");
const {once} = require("node:events");
const {promisify} = require("node:util");
const {setTimeout: delay} = require("node:timers/promises");
const assert = require("node:assert/strict");
const exec = promisify(execFile);
const crypto = require("node:crypto");
const repo = path.resolve(process.argv[2] ?? process.cwd());

async function listen(server) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return server.address().port;
}

async function attach(port, name) {
  const ws = new WebSocket("ws://127.0.0.1:" + port);
  const inbox = [];
  const sent = new Map();
  let id = 0;
  ws.addEventListener("message", event => {
    const incoming = JSON.parse(event.data);
    if (incoming.method) inbox.push(incoming);
    else if (sent.has(incoming.id)) {
      const {resolve, reject} = sent.get(incoming.id);
      sent.delete(incoming.id);
      if (incoming.error) reject(Error(JSON.stringify(incoming.error)));
      else resolve(incoming.result);
    }
  });
  async function call(method, params) {
    const requestId = ++id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        sent.delete(requestId);
        reject(Error(name + " timed out at " + method));
      }, 4000);
      sent.set(requestId, {
        resolve(value) {clearTimeout(timer); resolve(value);},
        reject(error) {clearTimeout(timer); reject(error);},
      });
      ws.send(JSON.stringify({id:requestId, method, params}));
    });
  }
  await once(ws, "open");
  await call("initialize", {clientInfo:{name, version:"1"}, capabilities:{experimentalApi:true}});
  ws.send(JSON.stringify({method:"initialized"}));
  return {call, inbox, ws};
}

async function waitFor(predicate, message) {
  for (let i = 0; i < 50; i++) {
    const result = await predicate();
    if (result) return result;
    await delay(100);
  }
  throw Error(message);
}

// Forward this fixture's CLI frames and discard exactly the first native turn acknowledgement.
function relay(port, calls) {
  const server = http.createServer();
  const sockets = new Set();
  const dropped = [];
  server.on("upgrade", (request, downstream) => {
    sockets.add(downstream);
    const upstream = new WebSocket("ws://127.0.0.1:" + port);
    const clientKey = request.headers["sec-websocket-key"];
    const accept = crypto.createHash("sha1").update(clientKey + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
    downstream.on("error", () => downstream.destroy());
    downstream.on("close", () => {
      sockets.delete(downstream);
      upstream.close();
    });
    upstream.addEventListener("error", () => downstream.destroy());
    upstream.addEventListener("close", () => downstream.destroy());
    let pending = Buffer.alloc(0);
    let dropId;
    upstream.addEventListener("open", () => {
      downstream.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
        "Sec-WebSocket-Accept: " + accept + "\r\n\r\n");
      downstream.on("data", chunk => {
        pending = Buffer.concat([pending, chunk]);
        while (pending.length >= 6) {
          const sizeCode = pending[1] & 127;
          const offset = sizeCode === 126 ? 4 : sizeCode === 127 ? 10 : 2;
          if (pending.length < offset + 4) return;
          const size = sizeCode === 126 ? pending.readUInt16BE(2)
            : sizeCode === 127 ? Number(pending.readBigUInt64BE(2)) : sizeCode;
          if (pending.length < offset + 4 + size) return;
          if ((pending[0] & 15) !== 1) {downstream.destroy(); return;}
          const text = Buffer.from(pending.subarray(offset + 4, offset + 4 + size));
          for (let i = 0; i < size; i++) text[i] ^= pending[offset + (i % 4)];
          pending = pending.subarray(offset + 4 + size);
          const frame = JSON.parse(text);
          calls.push(frame);
          if (frame.method === "turn/start" && dropped.length === 0) dropId = frame.id;
          upstream.send(text.toString());
        }
      });
    });
    upstream.addEventListener("message", event => {
      const response = JSON.parse(event.data);
      if (dropId !== undefined && response.id === dropId) {
        dropped.push(response.result?.turn?.id);
        downstream.destroy();
        return;
      }
      if (downstream.destroyed) return;
      const body = Buffer.from(event.data);
      const header = Buffer.alloc(body.length < 126 ? 2 : body.length <= 65535 ? 4 : 10);
      header[0] = 129;
      header[1] = header.length === 2 ? body.length : header.length === 4 ? 126 : 127;
      if (header.length === 4) header.writeUInt16BE(body.length, 2);
      if (header.length === 10) header.writeBigUInt64BE(BigInt(body.length), 2);
      downstream.write(Buffer.concat([header, body]));
    });
  });
  return {server, dropped, close() {for (const socket of sockets) socket.destroy(); server.close();}};
}

async function main() {
  const root = await fs.mkdtemp("/tmp/keel-native-lost-ack-");
  const cwd = path.join(root, "fixture");
  const profile = path.join(root, "profile");
  const home = path.join(root, "home");
  const socket = path.join(root, "native.sock");
  const relaySocket = path.join(root, "relay.sock");
  await Promise.all([profile, home, cwd].map(dir => fs.mkdir(dir)));
  const env = {PATH: process.env.PATH, HOME: home, CODEX_HOME: profile, XDG_CONFIG_HOME: path.join(root, "xdg")};
  const record = "lost-ack.a1";
  const answer = "ORIGINAL_AFTER_NATIVE_RESTART";
  let requestCount = 0;
  let host;
  let relayServer;
  const observers = [];
  const logs = [];
  const provider = http.createServer(async (request, response) => {
    for await (const _ of request) { /* Drain isolated input. */ }
    requestCount++;
    const item = {type:"message", role:"assistant", id:"fixture-answer", phase:"final_answer",
      content:[{type:"output_text", text:JSON.stringify({attemptId:record, result:answer})}]};
    const events = [
      {type:"response.created", response:{id:"fixture-response"}},
      {type:"response.output_item.done", item},
      {type:"response.completed", response:{id:"fixture-response",
        usage:{input_tokens:0, output_tokens:0, total_tokens:0}}},
    ];
    response.writeHead(200, {"Content-Type":"text/event-stream"});
    response.end(events.map(event => "event: " + event.type + "\ndata: " + JSON.stringify(event) + "\n\n").join(""));
  });
  const forwarder = net.createServer(incoming => {
    const endpoint = net.createConnection(socket);
    endpoint.on("error", () => incoming.destroy());
    incoming.on("error", () => endpoint.destroy());
    endpoint.pipe(incoming).pipe(endpoint);
  });
  async function stop() {
    if (host?.exitCode === null && host.signalCode === null) {
      const stopped = once(host, "exit");
      host.kill();
      await stopped;
    }
    await fs.rm(socket, {force:true});
  }
  try {
    const providerPort = await listen(provider);
    await exec("git", ["init", "-q"], {cwd, env});
    await fs.writeFile(path.join(profile, "config.toml"), [
      'model="fixture"', 'model_provider="keel_fixture"', '[model_providers.keel_fixture]',
      'name="Local fixture"', 'base_url="http://127.0.0.1:' + providerPort + '/v1"',
      'wire_api="responses"', 'requires_openai_auth=false', 'request_max_retries=0', 'stream_max_retries=0',
      '[projects.' + JSON.stringify(cwd) + ']', 'trust_level="trusted"',
    ].join("\n"));
    async function start() {
      host = spawn("codex", ["app-server", "--listen", "unix://" + socket], {cwd, env, stdio:["ignore","ignore","pipe"]});
      host.stderr.on("data", data => logs.push(data.toString()));
      await waitFor(() => fs.stat(socket).catch(() => null), "native socket not available");
    }
    await start();
    const port = await listen(forwarder);
    const calls = [];
    relayServer = relay(port, calls);
    relayServer.server.listen(relaySocket);
    await once(relayServer.server, "listening");
    async function keel(...args) {
      const result = await exec(process.execPath, [path.join(repo, "bin", "keel.js"),
        ...args, "--repo", cwd, "--role", "fixture-worker", "--json"], {cwd,env,timeout:15000});
      return JSON.parse(result.stdout);
    }
    const original = await keel("codex", "start", "--socket", relaySocket);
    const invocation = ["workflow", "deliver", "--record", record, "--text", "Return the isolated fixture result."];
    assert.equal((await keel(...invocation)).submission.state, "unknown");
    assert.equal(relayServer.dropped.length, 1);
    const [nativeTurn] = relayServer.dropped;
    assert(nativeTurn);
    const registry = path.join(cwd, ".git", "keel-chat", "codex-roles", "fixture-worker.json");
    const pending = await fs.readFile(registry);
    const reader = await attach(port, "fixture-before-native-restart");
    observers.push(reader);
    await waitFor(async () => {
      const turns = await reader.call("thread/turns/list", {threadId:original.thread, itemsView:"notLoaded", limit:8});
      return turns.data.some(turn => turn.id === nativeTurn && turn.status === "completed");
    }, "the actual native turn never finished");
    console.log("Original turn completed after acknowledgement was dropped:", nativeTurn);
    reader.ws.close();
    await stop();
    await start();
    const from = calls.length;
    const observed = await keel("workflow", "result", "--record", record);
    assert.deepEqual(observed.result, {state:"available", text:answer}, "native acknowledgement could not be recovered");
    assert.deepEqual(observed.delivery, {state:"acknowledged"});
    assert.deepEqual(await fs.readFile(registry), pending);
    assert.equal((await keel(...invocation)).submission.state, "acknowledged");
    const committed = await fs.readFile(registry);
    const settled = Object.values(JSON.parse(committed).deliveries);
    assert.deepEqual(settled.map(({turn}) => turn), [nativeTurn]);
    assert(calls.slice(from).every(({method}) => ["initialize","initialized","thread/read","thread/turns/list","thread/items/list"].includes(method)));
    assert.equal(calls.filter(({method}) => method === "turn/start").length, 1);
    assert.equal(requestCount, 1);
    await stop();
    const offlineFrom = calls.length;
    assert.equal((await keel(...invocation)).submission.state, "acknowledged");
    assert.equal(calls.length, offlineFrom);
    assert.deepEqual(await fs.readFile(registry), committed);
    console.log("Recovered the same native turn after restart and confirmed offline. Native inputs and provider requests: 1.");
  } catch (error) {
    console.error(logs.join("").slice(-4200));
    throw error;
  } finally {
    for (const reader of observers) reader.ws.close();
    relayServer?.close();
    await stop();
    forwarder.close();
    provider.close();
    await fs.rm(root,{recursive:true,force:true});
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
