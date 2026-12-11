const fs = require("node:fs");
const path = require("node:path");
if (process.argv[2] === "shift" && process.argv[3] === "wake-wait") {
  const rename = fs.renameSync;
  fs.renameSync = function (from, to) {
    rename(from, to);
    const record = String(to);
    if (!record.includes(path.join("groups", "dm-keel-shift--verify", "log") + path.sep)) return;
    if (!fs.readFileSync(record, "utf8").includes("your new shift starts now")) return;
    const output = process.env.KEEL_588_RESULT;
    fs.appendFileSync(output, `PUBLISHED ${Date.now()} ${record}\n`);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 4500);
    const present = fs.existsSync(record);
    fs.appendFileSync(output, `FINISH ${Date.now()} ${present}\n`);
    if (!present) throw new Error("fixture removed while wake writer was live");
  };
}
