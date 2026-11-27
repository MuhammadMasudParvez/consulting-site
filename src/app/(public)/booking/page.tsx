import { getSettings } from "@/lib/settings";
import { getServices } from "@/lib/content";
import { BookingForm } from "@/components/site/forms";
import { FollowUpLinks } from "@/components/site/follow-up";
import { pageMetadata, siteUrl } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata({ title: "Book a consultation", description: "Request a consultation about your business, marketing or brand.", path: "/booking" });
}

function calendlyEmbedUrl(raw: string, host: string): string | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" || !/(^|\.)calendly\.com$/.test(u.hostname)) return null;
    u.searchParams.set("embed_type", "Inline");
    u.searchParams.set("embed_domain", host);
    u.searchParams.set("hide_gdpr_banner", "1");
    return u.toString();
  } catch {
    return null;
  }
}

export default async function BookingPage() {
  const [s, services, base] = await Promise.all([getSettings(), getServices(), siteUrl()]);
  const calendly = calendlyEmbedUrl(s.contact.calendly_url, new URL(base).host);
  return (
    <>
      <section className="border-b border-line">
        <div className="container-x pb-14 pt-16 md:pt-24">
          <h1 className="t-h1 max-w-3xl">Book a consultation</h1>
          <p className="t-lead mt-6 max-w-2xl">
            {calendly
              ? "Pick a time directly in the calendar, or send a request with your preferred date and I will confirm it with you."
              : "Send your preferred date and time. I will confirm the appointment with you by email or WhatsApp."}
          </p>
        </div>
      </section>
      <section className="container-x py-16 md:py-20">
        <div className={`grid gap-16 ${calendly ? "lg:grid-cols-2" : "md:grid-cols-12"}`}>
          {calendly && (
            <div>
              <h2 className="t-h3">Choose a time in my calendar</h2>
              <p className="mt-2 text-muted">Powered by Calendly. Times shown are the times available in my calendar.</p>
              <iframe src={calendly} title="Calendly booking calendar" loading="lazy" className="mt-6 h-[720px] w-full rounded-[2px] border border-line bg-surface" />
            </div>
          )}
          <div className={calendly ? "" : "md:col-span-8"}>
            <h2 className="t-h3">{calendly ? "Or send a booking request" : "Booking request"}</h2>
            <p className="mt-2 mb-8 text-muted">This sends a request. It is not a confirmed appointment until I reply.</p>
            <BookingForm services={services.map((x) => x.title)} followUp={<FollowUpLinks c={s.contact} />} />
          </div>
        </div>
      </section>
    </>
  );
}
