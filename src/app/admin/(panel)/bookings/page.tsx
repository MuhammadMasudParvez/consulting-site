import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { all, first, type Value } from "@/lib/db";
import { Empty, Notice, PageHeader, Pagination, StatusPill } from "@/components/admin/ui";
import { BOOKING_STATUS_LABEL, BOOKING_TONE } from "@/lib/labels";
import { formatDateTime } from "@/lib/utils";

type Props = { searchParams: Promise<{ q?: string; status?: string; page?: string; deleted?: string }> };

export default async function Bookings({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const status = Object.keys(BOOKING_STATUS_LABEL).includes(sp.status ?? "") ? sp.status! : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const where: string[] = [];
  const args: Value[] = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (m) => "\\" + m)}%`;
    where.push("(name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR company LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\' OR service LIKE ? ESCAPE '\\')");
    args.push(like, like, like, like, like);
  }
  if (status) { where.push("status = ?"); args.push(status); }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const [rows, count, counts] = await Promise.all([
    all<{ id: number; name: string; company: string; service: string; preferred_date: string; preferred_time: string; status: string; created_at: string }>(
      `SELECT id, name, company, service, preferred_date, preferred_time, status, created_at FROM booking_requests ${w} ORDER BY id DESC LIMIT 25 OFFSET ?`, ...args, (page - 1) * 25),
    first<{ n: number }>(`SELECT COUNT(*) AS n FROM booking_requests ${w}`, ...args),
    all<{ status: string; n: number }>("SELECT status, COUNT(*) AS n FROM booking_requests GROUP BY status"),
  ]);
  const byStatus = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const pages = Math.max(1, Math.ceil((count?.n ?? 0) / 25));
  return (
    <>
      {sp.deleted && <Notice>Booking request deleted.</Notice>}
      <PageHeader title="Booking requests" description="Requests from the booking form. Confirm the time with the client by email or WhatsApp, then update the status here." />
      <nav aria-label="Filter by status" className="mb-4 flex flex-wrap gap-2">
        <Link href="/admin/bookings" className={`rounded-full border px-3 py-1.5 text-sm ${!status ? "border-primary bg-primary text-white" : "border-line bg-white"}`}>All</Link>
        {Object.entries(BOOKING_STATUS_LABEL).map(([v, l]) => (
          <Link key={v} href={`/admin/bookings?status=${v}`} className={`rounded-full border px-3 py-1.5 text-sm ${status === v ? "border-primary bg-primary text-white" : "border-line bg-white"}`}>{l} ({byStatus[v] ?? 0})</Link>
        ))}
      </nav>
      <form className="mb-4 flex gap-3" role="search">
        {status && <input type="hidden" name="status" value={status} />}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <input name="q" aria-label="Search booking requests" defaultValue={q} placeholder="Search name, email, company, phone or service" className="admin-input !pl-9" />
        </div>
        <button className="rounded border border-ink/20 bg-white px-4 py-2 text-sm font-semibold">Search</button>
      </form>
      {rows.length === 0 ? <Empty title={q || status ? "No requests match" : "No booking requests yet"}>Requests from your booking page will appear here.</Empty> : (
        <div className="overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-line bg-paper text-xs text-muted">
              <tr><th className="px-4 py-3">Client</th><th className="px-4 py-3">Service</th><th className="px-4 py-3">Preferred time</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Received</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-paper/60">
                  <td className="px-4 py-3"><Link href={`/admin/bookings/${r.id}`} className="font-semibold hover:text-primary">{r.name}</Link>{r.company && <span className="block text-xs text-muted">{r.company}</span>}</td>
                  <td className="px-4 py-3 text-muted">{r.service || "Not sure yet"}</td>
                  <td className="px-4 py-3">{r.preferred_date}<span className="block text-xs text-muted">{r.preferred_time}</span></td>
                  <td className="px-4 py-3"><StatusPill tone={BOOKING_TONE[r.status]}>{BOOKING_STATUS_LABEL[r.status]}</StatusPill></td>
                  <td className="px-4 py-3 text-xs text-muted">{formatDateTime(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={pages} makeHref={(p) => `/admin/bookings?${new URLSearchParams({ ...(q && { q }), ...(status && { status }), page: String(p) })}`} />
    </>
  );
}
