import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, Clock } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { ContactForm } from "@/components/site/forms";
import { FollowUpLinks } from "@/components/site/follow-up";
import { socialLinks } from "@/components/site/footer";
import { pageMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/utils";

export async function generateMetadata() {
  return pageMetadata({ title: "Contact", description: "Get in touch about business consulting or digital marketing strategy.", path: "/contact" });
}

export default async function ContactPage() {
  const s = await getSettings();
  const c = s.contact;
  const wa = whatsappLink(c.whatsapp);
  const items = [
    c.email && { icon: Mail, label: "Email", value: c.email, href: `mailto:${c.email}` },
    wa && { icon: MessageCircle, label: "WhatsApp", value: c.whatsapp, href: wa, external: true },
    c.phone && { icon: Phone, label: "Phone", value: c.phone, href: `tel:${c.phone.replace(/[^\d+]/g, "")}` },
    c.location && { icon: MapPin, label: "Location", value: c.location },
    c.office_hours && { icon: Clock, label: "Hours", value: c.office_hours },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string; external?: boolean }[];
  const socials = socialLinks(c);
  return (
    <section className="container-x pb-24 pt-16 md:pt-24">
      <div className="grid gap-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <h1 className="t-h1">Let&rsquo;s talk about your business</h1>
          <p className="t-lead mt-6">Send a message and I will reply within two working days. For a scheduled conversation, <Link href="/booking" className="link-u text-primary">book a consultation</Link>.</p>
          <ul className="mt-12 space-y-6">
            {items.map((it) => (
              <li key={it.label} className="flex gap-4">
                <it.icon size={20} className="mt-1 shrink-0 text-accent" aria-hidden />
                <div>
                  <p className="text-sm text-muted">{it.label}</p>
                  {it.href ? (
                    <a href={it.href} className="link-u text-lg" {...(it.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{it.value}</a>
                  ) : <p className="text-lg">{it.value}</p>}
                </div>
              </li>
            ))}
          </ul>
          {socials.length > 0 && (
            <div className="mt-12 border-t border-line pt-8">
              <p className="text-sm text-muted">Follow</p>
              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                {socials.map((l) => <li key={l.label}><a href={l.href} target="_blank" rel="noopener noreferrer" className="link-u font-semibold">{l.label}</a></li>)}
              </ul>
            </div>
          )}
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <div className="border border-line bg-surface p-6 sm:p-10">
            <h2 className="t-h3 mb-8">Send a message</h2>
            <ContactForm followUp={<FollowUpLinks c={c} />} />
          </div>
        </div>
      </div>
    </section>
  );
}
