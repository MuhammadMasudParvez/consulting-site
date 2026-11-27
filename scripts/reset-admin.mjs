#!/usr/bin/env node
/**
 * Forgot your admin password? This removes the admin account (your website content is NOT touched)
 * and creates a new one-time setup code. Then open /admin/setup and create the account again.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";

const isWin = process.platform === "win32";
const npx = isWin ? "npx.cmd" : "npx";
const run = (args, input) => {
  const r = spawnSync(npx, ["wrangler", ...args], { encoding: "utf8", input, stdio: [input ? "pipe" : "inherit", "pipe", "pipe"], shell: isWin });
  if (r.status !== 0) {
    console.error(r.stdout + r.stderr);
    process.exit(1);
  }
  return r.stdout;
};

const rl = createInterface({ input: process.stdin, output: process.stdout });
const answer = await rl.question("This removes the admin login so you can create it again. Website content is kept. Type YES to continue: ");
rl.close();
if (answer.trim() !== "YES") {
  console.log("Cancelled. Nothing was changed.");
  process.exit(0);
}
run(["d1", "execute", "DB", "--remote", "--command", "DELETE FROM admin_sessions; DELETE FROM admin_users; DELETE FROM rate_limits;"]);
const code = randomBytes(9).toString("base64url").replace(/[-_]/g, "x").toUpperCase();
run(["secret", "put", "SETUP_CODE"], code);
console.log("\nDone. Open https://<your-address>.workers.dev/admin/setup");
console.log(`Setup code: ${code}\n`);
