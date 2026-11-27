import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { all, first, type Value } from "@/lib/db";
import { Empty, Notice, PageHeader, Pagination, StatusPill } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

import { CONTACT_STATUS_LABEL } from "@/lib/labels";
type Props = { searchParams: Promise<{ q?: string; status?: string; read?: string; page?: string; deleted?: string }> };

export default async function Contacts({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const status = Object.keys(CONTACT_STATUS_LABEL).includes(sp.status ?? "") ? sp.status! : "";
  const read = sp.read === "unread" || sp.read === "read" ? sp.read : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const where: string[] = [];
  const args: Value[] = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (m) => "\\" + m)}%`;
    where.push("(name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR subject LIKE ? ESCAPE '\\' OR message LIKE ? ESCAPE '\\')");
    args.push(like, like, like, like);
  }
  if (status) { where.push("status = ?"); args.push(status); }
  if (read) { where.push("is_read = ?"); args.push(read === "read" ? 1 : 0); }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const [rows, count] = await Promise.all([
    all<{ id: number; name: string; email: string; subject: string; message: string; status: string; is_read: number; created_at: string }>(
      `SELECT id, name, email, subject, substr(message, 1, 140) AS message, status, is_read, created_at FROM contact_submissions ${w} ORDER BY id DESC LIMIT 25 OFFSET ?`, ...args, (page - 1) * 25),
    first<{ n: number }>(`SELECT COUNT(*) AS n FROM contact_submissions ${w}`, ...args),
  ]);
  const pages = Math.max(1, Math.ceil((count?.n ?? 0) / 25));
  return (
    <>
      {sp.deleted && <Notice>Message deleted.</Notice>}
      <PageHeader title="Messages" description="Everything sent through the contact form. Reply by email or WhatsApp from each message." />
      <form className="mb-4 flex flex-col gap-3 sm:flex-row" role="search">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <input name="q" aria-label="Search messages" defaultValue={q} placeholder="Search name, email or message" className="admin-input !pl-9" />
        </div>
        <select name="read" defaultValue={read} aria-label="Read status" className="admin-input sm:max-w-[10rem]"><option value="">Read and unread</option><option value="unread">Unread</option><option value="read">Read</option></select>
        <select name="status" defaultValue={status} aria-label="Status" className="admin-input sm:max-w-[10rem]"><option value="">Any status</option>{Object.entries(CONTACT_STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <button className="rounded border border-ink/20 bg-white px-4 py-2 text-sm font-semibold">Apply</button>
      </form>
      {rows.length === 0 ? <Empty title={q || status || read ? "No messages match" : "No messages yet"}>New messages from your contact form will appear here.</Empty> : (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/contacts/${r.id}`} className="flex flex-col gap-1 px-5 py-4 hover:bg-paper sm:flex-row sm:items-start sm:gap-6">
                <span className="flex w-full items-center gap-2 sm:w-56 sm:shrink-0">
                  {!r.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-accent" aria-label="Unread" />}
                  <span className={`truncate ${r.is_read ? "" : "font-bold"}`}>{r.name}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block truncate ${r.is_read ? "" : "font-semibold"}`}>{r.subject || "No subject"}</span>
                  <span className="block truncate text-sm text-muted">{r.message}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <StatusPill tone={r.status === "new" ? "amber" : r.status === "replied" ? "green" : r.status === "in_progress" ? "blue" : "gray"}>{CONTACT_STATUS_LABEL[r.status]}</StatusPill>
                  <span className="text-xs text-muted">{formatDateTime(r.created_at)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pagination page={page} pages={pages} makeHref={(p) => `/admin/contacts?${new URLSearchParams({ ...(q && { q }), ...(status && { status }), ...(read && { read }), page: String(p) })}`} />
    </>
  );
}
