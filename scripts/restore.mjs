#!/usr/bin/env node
/**
 * Restores images from a backup folder made by `npm run backup`.
 * Usage:  npm run restore-media -- backups/2026-11-27-10-00
 * (To restore the database itself, follow docs/BACKUP_AND_RESTORE.md.)
 */
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";

const isWin = process.platform === "win32";
const npx = isWin ? "npx.cmd" : "npx";
const dir = process.argv[2];
if (!dir) {
  console.error("Tell me which backup folder to use, e.g.  npm run restore-media -- backups/2026-11-27-10-00");
  process.exit(1);
}
const TYPES = { webp: "image/webp", jpg: "image/jpeg", png: "image/png", gif: "image/gif", ico: "image/x-icon" };
const files = readdirSync(path.join(dir, "media")).filter((f) => /^[a-z0-9]+\.(webp|jpg|png|gif|ico)$/.test(f));
for (const f of files) {
  const ext = f.split(".").pop();
  const r = spawnSync(npx, ["wrangler", "kv", "key", "put", f, "--binding", "MEDIA", "--remote", "--path", path.join(dir, "media", f), "--metadata", JSON.stringify({ contentType: TYPES[ext] })], { stdio: "inherit", shell: isWin });
  if (r.status !== 0) process.exit(1);
}
console.log(`Restored ${files.length} images. (Free plan: up to 1,000 uploads per day.)`);
