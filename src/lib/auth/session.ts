import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { first, run } from "@/lib/db";

export const SESSION_COOKIE = "admin_session";
const SESSION_DAYS = 7;

export interface AdminUser {
  id: number;
  email: string;
  name: string;
}

async function sha256(input: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createSession(userId: number) {
  const token = randomToken();
  const id = await sha256(token);
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  const ua = ((await headers()).get("user-agent") ?? "").slice(0, 200);
  await run("INSERT INTO admin_sessions (id, user_id, expires_at, user_agent) VALUES (?, ?, ?, ?)", id, userId, expires.toISOString(), ua);
  // Opportunistic cleanup of expired sessions
  await run("DELETE FROM admin_sessions WHERE expires_at < ?", new Date().toISOString());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export const getCurrentAdmin = cache(async (): Promise<AdminUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const id = await sha256(token);
  const row = await first<AdminUser & { expires_at: string }>(
    "SELECT u.id, u.email, u.name, s.expires_at FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id WHERE s.id = ?",
    id,
  );
  if (!row || row.expires_at < new Date().toISOString()) return null;
  return { id: row.id, email: row.email, name: row.name };
});

/** Call at the top of every admin page and server action. */
export async function requireAdmin(): Promise<AdminUser> {
  const user = await getCurrentAdmin();
  if (!user) redirect("/admin/login");
  return user;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await run("DELETE FROM admin_sessions WHERE id = ?", await sha256(token));
  store.delete(SESSION_COOKIE);
}

export async function destroyAllSessions(userId: number) {
  await run("DELETE FROM admin_sessions WHERE user_id = ?", userId);
}
