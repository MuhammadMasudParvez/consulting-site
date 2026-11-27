import { notFound } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { first } from "@/lib/db";
import { PageHeader, StatusPill } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm";
import { BookingUpdateForm } from "@/components/admin/booking-form";
import { deleteBooking, updateBooking } from "../../../actions";
import { BOOKING_STATUS_LABEL, BOOKING_TONE } from "@/lib/labels";
import { formatDateTime, whatsappLink } from "@/lib/utils";

type Booking = { id: number; name: string; email: string; phone: string; company: string; service: string; preferred_date: string; preferred_time: string; message: string; status: string; internal_notes: string; created_at: string };

export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const b = await first<Booking>("SELECT * FROM booking_requests WHERE id = ?", id);
  if (!b) notFound();
  const confirmText = `Hello ${b.name}, thank you for your consultation request. I can confirm our meeting on ${b.preferred_date} (${b.preferred_time}, Bangladesh time). `;
  const wa = whatsappLink(b.phone, confirmText);
  const mail = `mailto:${b.email}?subject=${encodeURIComponent("Your consultation request")}&body=${encodeURIComponent(confirmText)}`;
  const rows = [
    ["Email", b.email], ["Phone / WhatsApp", b.phone], ["Company", b.company], ["Service", b.service || "Not sure yet"],
    ["Preferred date", b.preferred_date], ["Preferred time", b.preferred_time], ["Received", formatDateTime(b.created_at)],
  ];
  return (
    <>
      <PageHeader back={{ href: "/admin/bookings", label: "Booking requests" }} title={b.name} actions={<ConfirmButton action={deleteBooking.bind(null, id)} title="Delete this booking request?" body="The request and your notes will be permanently deleted. This cannot be undone." />} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-lg border border-line bg-white p-6">
            <div className="flex items-center justify-between"><h2 className="font-semibold">Request details</h2><StatusPill tone={BOOKING_TONE[b.status]}>{BOOKING_STATUS_LABEL[b.status]}</StatusPill></div>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="break-words font-semibold">{v}</dd></div>)}
            </dl>
            {b.message && <><h3 className="mt-6 text-sm text-muted">Message</h3><p className="mt-1 whitespace-pre-wrap">{b.message}</p></>}
          </section>
          <section className="rounded-lg border border-line bg-white p-6">
            <h2 className="font-semibold">Contact the client</h2>
            <p className="mt-1 text-sm text-muted">The buttons open your email or WhatsApp with a ready-made confirmation message you can edit before sending.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={mail} className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-semibold text-white"><Mail size={16} /> Email</a>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold"><MessageCircle size={16} /> WhatsApp</a>}
              {b.phone && <a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold"><Phone size={16} /> Call</a>}
            </div>
          </section>
        </div>
        <BookingUpdateForm action={updateBooking.bind(null, id)} status={b.status} notes={b.internal_notes} />
      </div>
    </>
  );
}
