#!/usr/bin/env node
/**
 * One-command deployment to Cloudflare Workers (free plan).
 *
 *  - Signs you in to Cloudflare (opens your browser, first time only)
 *  - Creates the free D1 database and the free KV storage for images (first time only)
 *  - Creates/updates the database tables
 *  - Builds the website and uploads it to Cloudflare
 *  - Creates the secret keys used for passwords and for the first admin setup
 *
 * Safe to run again at any time: it re-uses everything that already exists.
 *
 * Used both on your computer (`npm run deploy`) and by GitHub Actions
 * (CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID environment variables).
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG = path.join(ROOT, "wrangler.jsonc");
const DB_NAME = "consulting-db";
const KV_TITLE = "consulting-media";
const PLACEHOLDER_DB = "00000000-0000-0000-0000-000000000000";
const PLACEHOLDER_KV = "00000000000000000000000000000000";
const CI = Boolean(process.env.CI || process.env.GITHUB_ACTIONS);
const isWin = process.platform === "win32";
const npx = isWin ? "npx.cmd" : "npx";

const c = { g: (s) => `\x1b[32m${s}\x1b[0m`, y: (s) => `\x1b[33m${s}\x1b[0m`, r: (s) => `\x1b[31m${s}\x1b[0m`, b: (s) => `\x1b[1m${s}\x1b[0m` };
let stepNo = 0;
const step = (msg) => console.log(`\n${c.b(`[${++stepNo}]`)} ${msg}`);
const fail = (msg, hint) => {
  console.error(`\n${c.r("✖ " + msg)}`);
  if (hint) console.error(c.y(hint));
  console.error(c.y("See docs/TROUBLESHOOTING.md for help."));
  process.exit(1);
};

/** Run wrangler and capture its output (non-interactive). */
function wrangler(args, { input, allowFail = false } = {}) {
  const res = spawnSync(npx, ["wrangler", ...args], {
    cwd: ROOT,
    encoding: "utf8",
    input,
    stdio: [input ? "pipe" : "ignore", "pipe", "pipe"],
    shell: isWin,
    env: { ...process.env, WRANGLER_SEND_METRICS: "false", FORCE_COLOR: "0" },
    maxBuffer: 64 * 1024 * 1024,
  });
  const out = (res.stdout || "") + (res.stderr || "");
  if (res.status !== 0 && !allowFail) {
    console.error(out);
    fail(`Command failed: wrangler ${args.join(" ")}`);
  }
  return { ok: res.status === 0, out, stdout: res.stdout || "" };
}

/** Run a command with live output (for long steps or ones that may open the browser). */
function live(cmd, args, extraEnv = {}) {
  const res = spawnSync(cmd, args, { cwd: ROOT, stdio: "inherit", shell: isWin, env: { ...process.env, WRANGLER_SEND_METRICS: "false", ...extraEnv } });
  return res.status === 0;
}

function parseJson(text) {
  const start = text.search(/[[{]/);
  if (start < 0) return null;
  try {
    return JSON.parse(text.slice(start));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------

console.log(c.b("\nConsulting website: deploy to Cloudflare (free plan)\n"));

const [major] = process.versions.node.split(".").map(Number);
if (major < 20) fail(`Node.js ${process.versions.node} is too old.`, "Install the LTS version from https://nodejs.org and run this again.");

if (!existsSync(path.join(ROOT, "node_modules", "wrangler"))) {
  step("Installing the website's tools (first time only, takes a few minutes)…");
  if (!live(isWin ? "npm.cmd" : "npm", ["install", "--no-audit", "--no-fund"])) fail("Installing failed.", "Check your internet connection and run the script again.");
}

step("Checking your Cloudflare sign-in…");
let who = wrangler(["whoami"], { allowFail: true });
if (!/You are logged in|associated with the email|Account ID/i.test(who.out) || /not authenticated/i.test(who.out)) {
  if (CI) fail("Cloudflare sign-in failed in GitHub Actions.", "Check the CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID secrets in your GitHub repository settings.");
  console.log("Your browser will open. Sign in to Cloudflare and click “Allow”. Then come back here.");
  if (!live(npx, ["wrangler", "login"])) fail("Cloudflare sign-in did not finish.");
  who = wrangler(["whoami"]);
}
console.log(c.g("✔ Signed in to Cloudflare"));
if (!CI && !process.env.CLOUDFLARE_ACCOUNT_ID) {
  const accounts = [...who.out.matchAll(/│\s*([^│\n]+?)\s*│\s*([0-9a-f]{32})\s*│/g)];
  if (accounts.length > 1) {
    console.log(c.y(`You have ${accounts.length} Cloudflare accounts. Using the first one: ${accounts[0][1]}`));
    console.log(c.y("To choose another, set CLOUDFLARE_ACCOUNT_ID before running (see docs/DEPLOYMENT.md)."));
    process.env.CLOUDFLARE_ACCOUNT_ID = accounts[0][2];
  }
}

let config = readFileSync(CONFIG, "utf8");

// --- D1 database ------------------------------------------------------------
step("Setting up the database (Cloudflare D1, free)…");
let dbId = config.match(/"database_id"\s*:\s*"([^"]+)"/)?.[1];
if (!dbId || dbId === PLACEHOLDER_DB || CI) {
  const list = parseJson(wrangler(["d1", "list", "--json"]).stdout) ?? [];
  const found = list.find((d) => d.name === DB_NAME);
  if (found) {
    dbId = found.uuid;
    console.log(`Found existing database ${DB_NAME}.`);
  } else {
    const out = wrangler(["d1", "create", DB_NAME, "--location", "apac", "--update-config=false"]).out;
    dbId = out.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/)?.[0];
    if (!dbId) fail("Could not read the new database id.", out);
    console.log(`Created database ${DB_NAME}.`);
  }
  config = config.replace(/("database_id"\s*:\s*")[^"]+(")/, `$1${dbId}$2`);
  writeFileSync(CONFIG, config);
}
console.log(c.g(`✔ Database ready (${dbId})`));

// --- KV namespace for images ----------------------------------------------
step("Setting up image storage (Workers KV, free, no payment card needed)…");
let kvId = config.match(/"binding"\s*:\s*"MEDIA"\s*,\s*"id"\s*:\s*"([^"]+)"/)?.[1];
if (!kvId || kvId === PLACEHOLDER_KV || CI) {
  const list = parseJson(wrangler(["kv", "namespace", "list"]).stdout) ?? [];
  const found = list.find((n) => n.title === KV_TITLE || n.title.endsWith(`-${KV_TITLE}`));
  if (found) {
    kvId = found.id;
    console.log("Found existing image storage.");
  } else {
    const out = wrangler(["kv", "namespace", "create", KV_TITLE, "--update-config=false"]).out;
    kvId = out.match(/\b[0-9a-f]{32}\b/)?.[0];
    if (!kvId) fail("Could not read the new storage id.", out);
    console.log("Created image storage.");
  }
  config = config.replace(/("binding"\s*:\s*"MEDIA"\s*,\s*"id"\s*:\s*")[^"]+(")/, `$1${kvId}$2`);
  writeFileSync(CONFIG, config);
}
console.log(c.g(`✔ Image storage ready (${kvId})`));

// --- Migrations -------------------------------------------------------------
step("Creating / updating database tables…");
wrangler(["d1", "migrations", "apply", "DB", "--remote"]);
console.log(c.g("✔ Database tables are up to date"));

// --- Build & deploy ---------------------------------------------------------
step("Building the website (this takes 1 to 3 minutes)…");
if (!live(npx, ["opennextjs-cloudflare", "build"], { NEXT_TELEMETRY_DISABLED: "1" })) {
  fail("The build failed.", isWin ? "On Windows, use the GitHub Actions method in docs/DEPLOYMENT.md (recommended) or WSL." : undefined);
}

step("Uploading to Cloudflare…");
if (!live(npx, ["opennextjs-cloudflare", "deploy"])) {
  fail("Upload failed.", "If the message mentions a workers.dev subdomain, open dash.cloudflare.com → Workers & Pages once, choose a subdomain, then run this again.");
}
console.log(c.g("✔ Website uploaded"));

// --- Secrets ----------------------------------------------------------------
step("Checking security keys…");
const secretList = wrangler(["secret", "list", "--format", "json"], { allowFail: true });
const secretsJson = parseJson(secretList.stdout);
if (!secretList.ok || !Array.isArray(secretsJson)) {
  // Never replace AUTH_PEPPER unless we are sure it is missing: replacing it would lock you out.
  fail("Could not read the list of security keys from Cloudflare.", "Wait a minute and run the script again.");
}
const secrets = secretsJson.map((s) => s.name);
if (!secrets.includes("AUTH_PEPPER")) {
  wrangler(["secret", "put", "AUTH_PEPPER"], { input: randomBytes(32).toString("base64url") });
  console.log("Created the password security key.");
}
const admins = parseJson(wrangler(["d1", "execute", "DB", "--remote", "--json", "--command", "SELECT COUNT(*) AS n FROM admin_users"]).stdout);
const adminCount = Number(admins?.[0]?.results?.[0]?.n ?? 0);
let setupCode = "";
if (adminCount === 0) {
  setupCode = process.env.SETUP_CODE || randomBytes(9).toString("base64url").replace(/[-_]/g, "x").toUpperCase();
  wrangler(["secret", "put", "SETUP_CODE"], { input: setupCode });
}
console.log(c.g("✔ Security keys ready"));

// --- Done -------------------------------------------------------------------
console.log(`\n${c.g(c.b("Done! Your website is live."))}`);
console.log("Your address is the https://…workers.dev link printed above by “Uploading to Cloudflare”.");
if (setupCode) {
  console.log(`\n${c.b("Create your admin account:")}`);
  console.log(`  1. Open  https://<your-address>.workers.dev/admin/setup`);
  if (CI && process.env.SETUP_CODE) console.log("  2. Enter the SETUP_CODE you saved in your GitHub repository secrets");
  else if (CI) console.log(`  2. Enter this setup code:  ${setupCode}   (visible only in this private log)`);
  else console.log(`  2. Enter this setup code:  ${c.b(setupCode)}`);
  console.log("  3. Choose your email and password\n");
} else {
  console.log(`\nSign in at https://<your-address>.workers.dev/admin\n`);
}
