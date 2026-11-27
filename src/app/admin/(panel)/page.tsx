import Link from "next/link";
import { CalendarCheck, Mail, Newspaper, FolderKanban, Clock, Plus } from "lucide-react";
import { all, first } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/session";
import { PageHeader, Notice, StatusPill, btnSecondary } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

type Props = { searchParams: Promise<{ welcome?: string }> };

const ACTION_LABEL: Record<string, string> = {
  create: "Created", update: "Updated", delete: "Deleted", publish: "Published", unpublish: "Unpublished",
  feature: "Changed featured", login: "Signed in", upload: "Uploaded",
};

export default async function Dashboard({ searchParams }: Props) {
  const user = await requireAdmin();
  const sp = await searchParams;
  const [stats, activity, bookings, contacts] = await Promise.all([
    first<Record<string, number>>(`SELECT
      (SELECT COUNT(*) FROM contact_submissions) AS contacts,
      (SELECT COUNT(*) FROM contact_submissions WHERE is_read = 0) AS unread,
      (SELECT COUNT(*) FROM booking_requests) AS bookings,
      (SELECT COUNT(*) FROM booking_requests WHERE status = 'pending') AS pending,
      (SELECT COUNT(*) FROM blog_posts) AS posts,
      (SELECT COUNT(*) FROM blog_posts WHERE status = 'published') AS published_posts,
      (SELECT COUNT(*) FROM projects WHERE is_published = 1) AS projects`),
    all<{ action: string; entity: string; summary: string; created_at: string; name: string | null }>(
      "SELECT a.action, a.entity, a.summary, a.created_at, u.name FROM activity_logs a LEFT JOIN admin_users u ON u.id = a.user_id ORDER BY a.id DESC LIMIT 10",
    ),
    all<{ id: number; name: string; service: string; preferred_date: string; status: string }>("SELECT id, name, service, preferred_date, status FROM booking_requests ORDER BY id DESC LIMIT 5"),
    all<{ id: number; name: string; subject: string; is_read: number; created_at: string }>("SELECT id, name, subject, is_read, created_at FROM contact_submissions ORDER BY id DESC LIMIT 5"),
  ]);
  const s = stats ?? {};
  const cards = [
    { label: "Contact messages", value: s.contacts, sub: `${s.unread ?? 0} unread`, href: "/admin/contacts", icon: Mail },
    { label: "Booking requests", value: s.bookings, sub: "all time", href: "/admin/bookings", icon: CalendarCheck },
    { label: "Pending bookings", value: s.pending, sub: "waiting for your reply", href: "/admin/bookings?status=pending", icon: Clock, highlight: (s.pending ?? 0) > 0 },
    { label: "Blog posts", value: s.posts, sub: `${s.published_posts ?? 0} published`, href: "/admin/blog", icon: Newspaper },
    { label: "Published projects", value: s.projects, sub: "visible on the website", href: "/admin/projects", icon: FolderKanban },
  ];
  return (
    <>
      {sp.welcome && <Notice>Welcome! Your admin account is ready. Start with Website identity and Contact & social.</Notice>}
      <PageHeader
        title={`Hello, ${user.name}`}
        description="Here is what is happening on your website."
        actions={<><Link href="/admin/blog/new" className={btnSecondary}><Plus size={16} /> New post</Link><Link href="/admin/projects/new" className={btnSecondary}><Plus size={16} /> New project</Link></>}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`rounded-lg border bg-white p-5 hover:border-primary ${c.highlight ? "border-accent" : "border-line"}`}>
            <c.icon size={20} className={c.highlight ? "text-accent" : "text-muted"} aria-hidden />
            <p className="mt-3 text-3xl font-bold">{c.value ?? 0}</p>
            <p className="mt-1 text-sm font-semibold">{c.label}</p>
            <p className="text-xs text-muted">{c.sub}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="font-semibold">Latest booking requests</h2><Link href="/admin/bookings" className="text-sm text-primary">View all</Link></div>
          {bookings.length === 0 ? <p className="p-5 text-muted">No booking requests yet.</p> : (
            <ul className="divide-y divide-line">
              {bookings.map((b) => (
                <li key={b.id}><Link href={`/admin/bookings/${b.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-paper">
                  <span><span className="font-semibold">{b.name}</span><span className="block text-sm text-muted">{b.service || "General"}, {b.preferred_date}</span></span>
                  <StatusPill tone={b.status === "pending" ? "amber" : b.status === "confirmed" ? "blue" : b.status === "completed" ? "green" : "gray"}>{b.status}</StatusPill>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-lg border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-4"><h2 className="font-semibold">Latest messages</h2><Link href="/admin/contacts" className="text-sm text-primary">View all</Link></div>
          {contacts.length === 0 ? <p className="p-5 text-muted">No messages yet.</p> : (
            <ul className="divide-y divide-line">
              {contacts.map((c) => (
                <li key={c.id}><Link href={`/admin/contacts/${c.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-paper">
                  <span><span className={c.is_read ? "" : "font-bold"}>{c.name}</span><span className="block text-sm text-muted">{c.subject || "No subject"}</span></span>
                  <span className="text-xs text-muted">{formatDateTime(c.created_at)}</span>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-lg border border-line bg-white">
        <h2 className="border-b border-line px-5 py-4 font-semibold">Recent activity</h2>
        {activity.length === 0 ? <p className="p-5 text-muted">Nothing yet.</p> : (
          <ul className="divide-y divide-line text-sm">
            {activity.map((a, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2 px-5 py-3">
                <span><span className="font-semibold">{ACTION_LABEL[a.action] ?? a.action}</span> {a.entity && <span className="text-muted">{a.entity}</span>} {a.summary && <span>: {a.summary}</span>}</span>
                <span className="text-muted">{formatDateTime(a.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
