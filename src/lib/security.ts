import "server-only";
import { headers } from "next/headers";
import { first, run } from "@/lib/db";

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

async function hashKey(input: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf).slice(0, 12), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Fixed-window rate limit stored in D1. Returns true when the action is allowed.
 * IPs are hashed before storage.
 */
export async function rateLimit(action: string, limit: number, windowSeconds: number): Promise<boolean> {
  const ip = await clientIp();
  const key = `${action}:${await hashKey(ip)}`;
  const now = Math.floor(Date.now() / 1000);
  const row = await first<{ count: number; window_start: number }>("SELECT count, window_start FROM rate_limits WHERE key = ?", key);
  if (!row || now - row.window_start >= windowSeconds) {
    await run(
      "INSERT INTO rate_limits (key, count, window_start) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, window_start = excluded.window_start",
      key,
      now,
    );
    if (Math.random() < 0.05) await run("DELETE FROM rate_limits WHERE window_start < ?", now - 86400);
    return true;
  }
  if (row.count >= limit) return false;
  await run("UPDATE rate_limits SET count = count + 1 WHERE key = ?", key);
  return true;
}

export async function resetRateLimit(action: string) {
  const ip = await clientIp();
  await run("DELETE FROM rate_limits WHERE key = ?", `${action}:${await hashKey(ip)}`);
}

/** Same-origin check for route handlers (server actions already verify Origin). */
export async function isSameOrigin(request: Request): Promise<boolean> {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function logActivity(userId: number | null, action: string, entity = "", entityId: string | number = "", summary = "") {
  try {
    await run(
      "INSERT INTO activity_logs (user_id, action, entity, entity_id, summary) VALUES (?, ?, ?, ?, ?)",
      userId,
      action,
      entity,
      String(entityId),
      summary.slice(0, 200),
    );
  } catch {
    /* logging must never break the request */
  }
}
