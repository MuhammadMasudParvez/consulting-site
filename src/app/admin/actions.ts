"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { all, batch, first, ident, run, nowIso, type Value } from "@/lib/db";
import { createSession, destroyAllSessions, destroySession, requireAdmin } from "@/lib/auth/session";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/auth/password";
import { logActivity, rateLimit, resetRateLimit } from "@/lib/security";
import { allFields, getEntity } from "@/lib/entities";
import type { Field } from "@/lib/fields";
import { SETTINGS_FORMS, type SettingsKey } from "@/lib/settings-schema";
import { saveSettings } from "@/lib/settings";
import { sanitizeHtml } from "@/lib/sanitize";
import { readingMinutes, slugify } from "@/lib/utils";
import { getEnv } from "@/lib/cf";

async function pepper() {
  return (await getEnv()).AUTH_PEPPER ?? "";
}

export type ActionState = { ok: boolean; message: string; errors?: Record<string, string>; redirectTo?: string };

/* ------------------------------------------------------------------ */
/* Authentication                                                       */
/* ------------------------------------------------------------------ */

export async function login(_: ActionState, fd: FormData): Promise<ActionState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(fd.get("password") ?? "").slice(0, 200);
  if (!email || !password) return { ok: false, message: "Enter your email and password." };
  if (!(await rateLimit("login", 5, 900))) return { ok: false, message: "Too many attempts. For your security, wait 15 minutes and try again." };
  const user = await first<{ id: number; password_hash: string }>("SELECT id, password_hash FROM admin_users WHERE email = ?", email);
  // Always run a hash comparison so response time does not reveal whether the email exists
  const ok = await verifyPassword(password, user?.password_hash ?? "pbkdf2p$30000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=", await pepper());
  if (!user || !ok) return { ok: false, message: "Email or password is incorrect." };
  await resetRateLimit("login");
  await createSession(user.id);
  await run("UPDATE admin_users SET last_login_at = ? WHERE id = ?", nowIso(), user.id);
  await logActivity(user.id, "login");
  redirect("/admin");
}

export async function setupFirstAdmin(_: ActionState, fd: FormData): Promise<ActionState> {
  const env = await getEnv();
  const existing = await first<{ n: number }>("SELECT COUNT(*) AS n FROM admin_users");
  if ((existing?.n ?? 0) > 0) return { ok: false, message: "An administrator already exists. Please sign in instead." };
  if (!(await rateLimit("setup", 5, 900))) return { ok: false, message: "Too many attempts. Wait 15 minutes and try again." };
  const code = String(fd.get("setup_code") ?? "").trim();
  const expected = env.SETUP_CODE ?? "";
  if (!expected) return { ok: false, message: "No setup code is configured. Run the deploy script again, or see the Troubleshooting guide." };
  if (code.length !== expected.length || code !== expected) return { ok: false, message: "Check the highlighted fields.", errors: { setup_code: "The setup code is not correct." } };
  if (!env.AUTH_PEPPER) return { ok: false, message: "The AUTH_PEPPER secret is missing. Run the deploy script again." };
  const name = String(fd.get("name") ?? "").trim().slice(0, 80) || "Administrator";
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm_password") ?? "");
  const errors: Record<string, string> = {};
  if (!z.string().email().safeParse(email).success) errors.email = "Enter a valid email address.";
  const problem = passwordProblem(password);
  if (problem) errors.password = problem;
  else if (password !== confirm) errors.confirm_password = "The two passwords do not match.";
  if (Object.keys(errors).length) return { ok: false, message: "Check the highlighted fields.", errors };
  // INSERT ... WHERE NOT EXISTS guards against two people racing through setup at once
  const res = await run(
    "INSERT INTO admin_users (email, name, password_hash) SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM admin_users)",
    email, name, await hashPassword(password, env.AUTH_PEPPER),
  );
  if (!res.meta.changes) return { ok: false, message: "An administrator already exists. Please sign in instead." };
  const id = Number(res.meta.last_row_id);
  await createSession(id);
  await logActivity(id, "create", "account", id, "First administrator created");
  redirect("/admin?welcome=1");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

export async function updateAccount(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const name = String(fd.get("name") ?? "").trim().slice(0, 80);
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const current = String(fd.get("current_password") ?? "");
  const next = String(fd.get("new_password") ?? "");
  const confirm = String(fd.get("confirm_password") ?? "");
  if (!z.string().email().safeParse(email).success) return { ok: false, message: "Check the highlighted fields.", errors: { email: "Enter a valid email address." } };
  const row = await first<{ password_hash: string }>("SELECT password_hash FROM admin_users WHERE id = ?", user.id);
  if (!row || !(await verifyPassword(current, row.password_hash, await pepper()))) return { ok: false, message: "Check the highlighted fields.", errors: { current_password: "Your current password is not correct." } };
  if (next) {
    const problem = passwordProblem(next);
    if (problem) return { ok: false, message: "Check the highlighted fields.", errors: { new_password: problem } };
    if (next !== confirm) return { ok: false, message: "Check the highlighted fields.", errors: { confirm_password: "The two new passwords do not match." } };
    await run("UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?", await hashPassword(next, await pepper()), nowIso(), user.id);
    await destroyAllSessions(user.id);
    await createSession(user.id);
  }
  try {
    await run("UPDATE admin_users SET name = ?, email = ?, updated_at = ? WHERE id = ?", name || "Administrator", email, nowIso(), user.id);
  } catch {
    return { ok: false, message: "That email is already used by another account." };
  }
  await logActivity(user.id, "update", "account", user.id, next ? "Changed password" : "Updated account");
  return { ok: true, message: next ? "Account saved and password changed. Other devices have been signed out." : "Account saved." };
}

export async function signOutEverywhere() {
  const user = await requireAdmin();
  await destroyAllSessions(user.id);
  redirect("/admin/login");
}

/* ------------------------------------------------------------------ */
/* Field parsing                                                        */
/* ------------------------------------------------------------------ */

const IMAGE_OK = /^(\/media\/[a-z0-9]+\.(webp|jpg|png|gif|ico)|https:\/\/[^\s"'<>]+)$/;

function parseField(f: Field, fd: FormData, errors: Record<string, string>): unknown {
  const raw = fd.get(f.name);
  const str = typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim() : "";
  const max = f.max ?? (f.type === "richtext" ? 200_000 : f.type === "repeater" || f.type === "gallery" ? 100_000 : f.type === "textarea" || f.type === "lines" ? 10_000 : 500);
  if (f.type !== "toggle" && str.length > max) errors[f.name] = `Keep this under ${max} characters.`;
  if (f.required && !str) errors[f.name] = "This field is required.";
  switch (f.type) {
    case "toggle":
      return raw === "on" || raw === "1";
    case "number": {
      const n = Number(str || 0);
      if (!Number.isFinite(n)) errors[f.name] = "Enter a number.";
      return Math.trunc(n) || 0;
    }
    case "email":
      if (str && !z.string().email().safeParse(str).success) errors[f.name] = "Enter a valid email address.";
      return str;
    case "url":
      if (str && !/^https?:\/\/[^\s"'<>]+$/i.test(str)) errors[f.name] = "Enter a full link starting with https://";
      return str;
    case "image":
      if (str && !IMAGE_OK.test(str)) errors[f.name] = "Upload an image or paste a link starting with https://";
      return str;
    case "color":
      if (str && !/^#[0-9a-fA-F]{6}$/.test(str)) errors[f.name] = "Use a colour like #0F3D32.";
      return str;
    case "date":
      if (str && !/^\d{4}-\d{2}-\d{2}$/.test(str)) errors[f.name] = "Choose a date.";
      return str;
    case "month":
      if (str && !/^\d{4}-\d{2}$/.test(str)) errors[f.name] = "Choose a month.";
      return str;
    case "select":
      if (f.options?.length && str && !f.options.some((o) => o.value === str)) errors[f.name] = "Choose an option from the list.";
      return str;
    case "lines":
      return str.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 50).map((l) => l.slice(0, 300));
    case "repeater": {
      try {
        const arr = JSON.parse(str || "[]");
        if (!Array.isArray(arr)) return [];
        const names = (f.fields ?? []).map((x) => x.name);
        return arr.slice(0, 30).map((item) => Object.fromEntries(names.map((n) => [n, String(item?.[n] ?? "").slice(0, 2000)])))
          .filter((item) => Object.values(item).some((v) => (v as string).trim()));
      } catch {
        errors[f.name] = "Could not read this list. Please try again.";
        return [];
      }
    }
    case "gallery": {
      try {
        const arr = JSON.parse(str || "[]");
        if (!Array.isArray(arr)) return [];
        return arr
          .slice(0, 40)
          .map((g) => ({ url: String(g?.url ?? ""), caption: String(g?.caption ?? "").slice(0, 300) }))
          .filter((g) => IMAGE_OK.test(g.url));
      } catch {
        return [];
      }
    }
    case "richtext":
      return sanitizeHtml(str);
    default:
      return str;
  }
}

/* ------------------------------------------------------------------ */
/* Settings                                                             */
/* ------------------------------------------------------------------ */

export async function saveSettingsAction(key: SettingsKey, _: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const form = SETTINGS_FORMS[key];
  if (!form) return { ok: false, message: "Unknown settings section." };
  const errors: Record<string, string> = {};
  const value: Record<string, unknown> = {};
  for (const f of form.groups.flatMap((g) => g.fields)) value[f.name] = parseField(f, fd, errors);
  if (Object.keys(errors).length) return { ok: false, message: "Some fields need attention. Nothing was saved yet.", errors };
  if (typeof value.site_url === "string") value.site_url = value.site_url.replace(/\/+$/, "");
  await saveSettings(key, value);
  await logActivity(user.id, "update", "settings", key, form.title);
  revalidatePath("/", "layout");
  return { ok: true, message: "Changes saved. They are live on your website now." };
}

/* ------------------------------------------------------------------ */
/* Generic content (services, projects, blog, testimonials, FAQ…)      */
/* ------------------------------------------------------------------ */

async function uniqueSlug(table: string, base: string, excludeId: number | null) {
  let slug = slugify(base);
  for (let i = 2; i < 100; i++) {
    const hit = await first<{ id: number }>(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`, slug, excludeId ?? -1);
    if (!hit) return slug;
    slug = `${slugify(base).slice(0, 74)}-${i}`;
  }
  return `${slugify(base).slice(0, 60)}-${Date.now()}`;
}

async function syncTags(postId: number, raw: string) {
  const names = Array.from(new Set(raw.split(",").map((t) => t.trim()).filter(Boolean).map((t) => t.slice(0, 40)))).slice(0, 15);
  const stmts: { sql: string; params?: Value[] }[] = [{ sql: "DELETE FROM blog_post_tags WHERE post_id = ?", params: [postId] }];
  for (const name of names) {
    const slug = slugify(name);
    stmts.push({ sql: "INSERT INTO blog_tags (name, slug) VALUES (?, ?) ON CONFLICT(slug) DO NOTHING", params: [name, slug] });
    stmts.push({ sql: "INSERT OR IGNORE INTO blog_post_tags (post_id, tag_id) SELECT ?, id FROM blog_tags WHERE slug = ?", params: [postId, slug] });
  }
  stmts.push({ sql: "DELETE FROM blog_tags WHERE id NOT IN (SELECT tag_id FROM blog_post_tags)" });
  await batch(stmts);
}

export async function saveEntity(entityKey: string, id: number | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const cfg = getEntity(entityKey);
  if (!cfg) return { ok: false, message: "Unknown section." };

  const errors: Record<string, string> = {};
  const values: Record<string, unknown> = {};
  const fields = allFields(cfg);
  for (const f of fields) {
    if (f.name === "category_id") {
      const v = String(fd.get("category_id") ?? "");
      values.category_id = v ? Number(v) || null : null;
      continue;
    }
    values[f.name] = parseField(f, fd, errors);
  }
  if (Object.keys(errors).length) return { ok: false, message: "Some fields need attention. Nothing was saved yet.", errors };

  // Virtual fields handled separately
  const gallery = values.gallery as { url: string; caption: string }[] | undefined;
  const tags = values.tags as string | undefined;
  delete values.gallery;
  delete values.tags;

  if (cfg.slugFrom) {
    const base = (values.slug as string) || (values[cfg.slugFrom] as string);
    values.slug = await uniqueSlug(cfg.table, base, id);
  }

  if (cfg.key === "blog") {
    const html = values.content_html as string;
    values.reading_minutes = readingMinutes(html);
    const date = values.published_at as string;
    if (values.status === "published") {
      if (date) {
        const existing = id ? await first<{ published_at: string | null }>("SELECT published_at FROM blog_posts WHERE id = ?", id) : null;
        values.published_at = existing?.published_at?.slice(0, 10) === date ? existing.published_at : `${date}T00:00:00.000Z`;
      } else {
        values.published_at = nowIso();
      }
    } else {
      values.published_at = date ? `${date}T00:00:00.000Z` : null;
    }
    if (values.category_id) {
      const cat = await first("SELECT id FROM blog_categories WHERE id = ?", values.category_id as number);
      if (!cat) values.category_id = null;
    }
  }

  // Convert to DB values
  const cols: string[] = [];
  const params: Value[] = [];
  for (const [k, v] of Object.entries(values)) {
    cols.push(k);
    if (Array.isArray(v)) params.push(JSON.stringify(v));
    else if (typeof v === "boolean") params.push(v ? 1 : 0);
    else params.push(v as Value);
  }
  const allowed = [...fields.map((f) => f.name), "slug", "reading_minutes", "published_at"];
  cols.forEach((c) => ident(c, allowed));

  let savedId = id;
  if (id) {
    const sets = cols.map((c) => `${c} = ?`).join(", ");
    const res = await run(`UPDATE ${cfg.table} SET ${sets}, updated_at = ? WHERE id = ?`, ...params, nowIso(), id);
    if (!res.meta.changes) return { ok: false, message: "This item no longer exists. It may have been deleted." };
  } else {
    if (cfg.orderable && !fd.get("sort_order")) {
      const max = await first<{ m: number }>(`SELECT COALESCE(MAX(sort_order), 0) AS m FROM ${cfg.table}`);
      const i = cols.indexOf("sort_order");
      if (i >= 0) params[i] = (max?.m ?? 0) + 1;
    }
    const res = await run(`INSERT INTO ${cfg.table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`, ...params);
    savedId = Number(res.meta.last_row_id);
  }

  if (gallery && savedId && cfg.key === "projects") {
    await batch([
      { sql: "DELETE FROM project_images WHERE project_id = ?", params: [savedId] },
      ...gallery.map((g, i) => ({ sql: "INSERT INTO project_images (project_id, image_url, caption, sort_order) VALUES (?, ?, ?, ?)", params: [savedId, g.url, g.caption, i] as Value[] })),
    ]);
  }
  if (tags !== undefined && savedId && cfg.key === "blog") await syncTags(savedId, tags);

  const title = String(values[cfg.titleField] ?? "");
  await logActivity(user.id, id ? "update" : "create", cfg.key, savedId ?? "", title);
  revalidatePath("/", "layout");
  if (!id) return { ok: true, message: `${cfg.singular[0].toUpperCase() + cfg.singular.slice(1)} created.`, redirectTo: `/admin/${cfg.key}/${savedId}?created=1` };
  return { ok: true, message: "Changes saved." };
}

export async function deleteEntity(entityKey: string, id: number) {
  const user = await requireAdmin();
  const cfg = getEntity(entityKey);
  if (!cfg) return;
  const row = await first<Record<string, string>>(`SELECT ${cfg.titleField} AS t FROM ${cfg.table} WHERE id = ?`, id);
  await run(`DELETE FROM ${cfg.table} WHERE id = ?`, id);
  if (cfg.key === "blog") await run("DELETE FROM blog_tags WHERE id NOT IN (SELECT tag_id FROM blog_post_tags)");
  await logActivity(user.id, "delete", cfg.key, id, String(row?.t ?? ""));
  revalidatePath("/", "layout");
  redirect(`/admin/${cfg.key}?deleted=1`);
}

export async function togglePublish(entityKey: string, id: number) {
  const user = await requireAdmin();
  const cfg = getEntity(entityKey);
  if (!cfg?.publish) return;
  const p = cfg.publish;
  const col = ident(p.column, ["is_published", "status"]);
  const row = await first<Record<string, unknown>>(`SELECT ${col} AS v FROM ${cfg.table} WHERE id = ?`, id);
  if (!row) return;
  const next = row.v === p.on ? p.off : p.on;
  if (cfg.key === "blog" && next === "published") {
    await run(`UPDATE blog_posts SET status = 'published', published_at = COALESCE(published_at, ?), updated_at = ? WHERE id = ?`, nowIso(), nowIso(), id);
  } else {
    await run(`UPDATE ${cfg.table} SET ${col} = ?, updated_at = ? WHERE id = ?`, next, nowIso(), id);
  }
  await logActivity(user.id, next === p.on ? "publish" : "unpublish", cfg.key, id);
  revalidatePath("/", "layout");
}

export async function toggleFeatured(entityKey: string, id: number) {
  const user = await requireAdmin();
  const cfg = getEntity(entityKey);
  if (!cfg?.featured) return;
  await run(`UPDATE ${cfg.table} SET is_featured = 1 - is_featured, updated_at = ? WHERE id = ?`, nowIso(), id);
  await logActivity(user.id, "feature", cfg.key, id);
  revalidatePath("/", "layout");
}

export async function moveEntity(entityKey: string, id: number, direction: "up" | "down") {
  await requireAdmin();
  const cfg = getEntity(entityKey);
  if (!cfg?.orderable) return;
  const rows = await all<{ id: number }>(`SELECT id FROM ${cfg.table} ORDER BY sort_order, id`);
  const i = rows.findIndex((r) => r.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= rows.length) return;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  await batch(rows.map((r, idx) => ({ sql: `UPDATE ${cfg.table} SET sort_order = ? WHERE id = ?`, params: [idx + 1, r.id] })));
  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------------ */
/* Contact submissions                                                  */
/* ------------------------------------------------------------------ */

const CONTACT_STATUS = ["new", "in_progress", "replied", "archived"];
const BOOKING_STATUS = ["pending", "confirmed", "completed", "cancelled"];

export async function updateContact(id: number, fd: FormData) {
  const user = await requireAdmin();
  const status = String(fd.get("status") ?? "");
  const isRead = fd.get("is_read") === "1" ? 1 : 0;
  if (!CONTACT_STATUS.includes(status)) return;
  await run("UPDATE contact_submissions SET status = ?, is_read = ?, updated_at = ? WHERE id = ?", status, isRead, nowIso(), id);
  await logActivity(user.id, "update", "contact", id, `Status: ${status}`);
  revalidatePath("/admin/contacts");
}

export async function setContactRead(id: number, read: boolean) {
  await requireAdmin();
  await run("UPDATE contact_submissions SET is_read = ?, updated_at = ? WHERE id = ?", read ? 1 : 0, nowIso(), id);
  revalidatePath("/admin/contacts");
}

export async function deleteContact(id: number) {
  const user = await requireAdmin();
  await run("DELETE FROM contact_submissions WHERE id = ?", id);
  await logActivity(user.id, "delete", "contact", id);
  redirect("/admin/contacts?deleted=1");
}

export async function updateBooking(id: number, _: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireAdmin();
  const status = String(fd.get("status") ?? "");
  const notes = String(fd.get("internal_notes") ?? "").slice(0, 5000);
  if (!BOOKING_STATUS.includes(status)) return { ok: false, message: "Choose a valid status." };
  await run("UPDATE booking_requests SET status = ?, internal_notes = ?, updated_at = ? WHERE id = ?", status, notes, nowIso(), id);
  await logActivity(user.id, "update", "booking", id, `Status: ${status}`);
  revalidatePath("/admin/bookings");
  return { ok: true, message: "Booking updated." };
}

export async function deleteBooking(id: number) {
  const user = await requireAdmin();
  await run("DELETE FROM booking_requests WHERE id = ?", id);
  await logActivity(user.id, "delete", "booking", id);
  redirect("/admin/bookings?deleted=1");
}

/* ------------------------------------------------------------------ */
/* Media                                                                */
/* ------------------------------------------------------------------ */

export async function deleteMedia(id: string) {
  const user = await requireAdmin();
  if (!/^[a-z0-9]+\.(webp|jpg|png|gif|ico)$/.test(id)) return;
  const env = await getEnv();
  await env.MEDIA.delete(id);
  await run("DELETE FROM media WHERE id = ?", id);
  await logActivity(user.id, "delete", "media", id);
  revalidatePath("/admin/media");
}

export async function deleteUnusedMedia() {
  const user = await requireAdmin();
  const { findUsedMedia } = await import("@/lib/media-usage");
  const used = await findUsedMedia();
  const files = await all<{ id: string }>("SELECT id FROM media");
  const unused = files.filter((f) => !used.has(f.id));
  const env = await getEnv();
  for (const f of unused) {
    await env.MEDIA.delete(f.id);
    await run("DELETE FROM media WHERE id = ?", f.id);
  }
  await logActivity(user.id, "delete", "media", "", `Removed ${unused.length} unused files`);
  revalidatePath("/admin/media");
  redirect(`/admin/media?removed=${unused.length}`);
}
