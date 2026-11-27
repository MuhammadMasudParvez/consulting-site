import { notFound } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { first, run } from "@/lib/db";
import { PageHeader } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm";
import { deleteContact, setContactRead, updateContact } from "../../../actions";
import { formatDateTime, whatsappLink } from "@/lib/utils";
import { CONTACT_STATUS_LABEL } from "@/lib/labels";

export default async function ContactDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const m = await first<{ id: number; name: string; email: string; phone: string; subject: string; message: string; status: string; is_read: number; created_at: string }>("SELECT * FROM contact_submissions WHERE id = ?", id);
  if (!m) notFound();
  if (!m.is_read) await run("UPDATE contact_submissions SET is_read = 1 WHERE id = ?", id);
  const wa = whatsappLink(m.phone, `Hello ${m.name}, thank you for your message.`);
  const reply = `mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || "Your message"}`)}`;
  return (
    <>
      <PageHeader back={{ href: "/admin/contacts", label: "Messages" }} title={m.subject || `Message from ${m.name}`} actions={<ConfirmButton action={deleteContact.bind(null, id)} title="Delete this message?" body="The message will be permanently deleted. This cannot be undone." />} />
      <div className="grid gap-6 lg:grid-cols-3">
        <article className="rounded-lg border border-line bg-white p-6 lg:col-span-2">
          <p className="text-sm text-muted">Received {formatDateTime(m.created_at)}</p>
          <p className="mt-4 whitespace-pre-wrap text-base leading-relaxed">{m.message}</p>
          <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
            <a href={reply} className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-semibold text-white"><Mail size={16} /> Reply by email</a>
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold"><MessageCircle size={16} /> Reply on WhatsApp</a>}
            {m.phone && <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold"><Phone size={16} /> Call</a>}
          </div>
        </article>
        <aside className="space-y-6">
          <div className="rounded-lg border border-line bg-white p-6">
            <h2 className="font-semibold">Sender</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div><dt className="text-muted">Name</dt><dd className="font-semibold">{m.name}</dd></div>
              <div><dt className="text-muted">Email</dt><dd className="break-all">{m.email}</dd></div>
              {m.phone && <div><dt className="text-muted">Phone / WhatsApp</dt><dd>{m.phone}</dd></div>}
            </dl>
          </div>
          <form action={updateContact.bind(null, id)} className="rounded-lg border border-line bg-white p-6">
            <h2 className="font-semibold">Status</h2>
            <label htmlFor="status" className="sr-only">Status</label>
            <select id="status" name="status" defaultValue={m.status} className="admin-input mt-3">
              {Object.entries(CONTACT_STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <input type="hidden" name="is_read" value="1" />
            <button className="mt-3 w-full rounded bg-primary px-4 py-2.5 text-sm font-semibold text-white">Save status</button>
          </form>
          <form action={setContactRead.bind(null, id, false)}>
            <button className="w-full rounded border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold">Mark as unread</button>
          </form>
        </aside>
      </div>
    </>
  );
}
