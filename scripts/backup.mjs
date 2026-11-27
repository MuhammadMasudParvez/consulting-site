#!/usr/bin/env node
/**
 * Downloads a full backup of your live website data to the backups/ folder:
 *   backups/<date>/database.sql   all text content, settings, messages, bookings
 *   backups/<date>/media/          all uploaded images
 * Keep the folder somewhere safe (for example Google Drive).
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const isWin = process.platform === "win32";
const npx = isWin ? "npx.cmd" : "npx";
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
const dir = path.join("backups", stamp);
mkdirSync(path.join(dir, "media"), { recursive: true });

function wrangler(args, binary = false) {
  const r = spawnSync(npx, ["wrangler", ...args], { encoding: binary ? "buffer" : "utf8", stdio: ["ignore", "pipe", "pipe"], shell: isWin, maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0) {
    console.error(String(r.stderr));
    process.exit(1);
  }
  return r.stdout;
}

console.log("Exporting the database…");
wrangler(["d1", "export", "DB", "--remote", "--output", path.join(dir, "database.sql")]);
console.log("✔ database.sql");

if (!process.argv.includes("--skip-media")) {
  console.log("Downloading images…");
  const keys = JSON.parse(wrangler(["kv", "key", "list", "--binding", "MEDIA", "--remote"]));
  for (const { name } of keys) {
    if (!/^[a-z0-9]+\.(webp|jpg|png|gif|ico)$/.test(name)) continue;
    writeFileSync(path.join(dir, "media", name), wrangler(["kv", "key", "get", name, "--binding", "MEDIA", "--remote"], true));
    process.stdout.write(".");
  }
  console.log(`\n✔ ${keys.length} images`);
}
console.log(`\nBackup saved in ${dir}`);
