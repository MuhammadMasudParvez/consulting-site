import Link from "next/link";
import type { Settings } from "@/lib/settings-schema";
import { whatsappLink } from "@/lib/utils";

export function socialLinks(c: Settings["contact"]) {
  return [
    { label: "LinkedIn", href: c.linkedin },
    { label: "Facebook", href: c.facebook },
    { label: "Instagram", href: c.instagram },
    { label: "X", href: c.x },
    { label: "YouTube", href: c.youtube },
  ].filter((l) => /^https?:\/\//.test(l.href));
}

export function SiteFooter({ s }: { s: Settings }) {
  const year = new Date().getFullYear();
  const wa = whatsappLink(s.contact.whatsapp);
  const socials = socialLinks(s.contact);
  return (
    <footer className="border-t border-white/10 bg-primary text-white/85">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-2xl text-white">{s.identity.site_name}</p>
          <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-white/70">{s.identity.footer_text}</p>
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <p className="mb-4 text-sm font-semibold text-white">Explore</p>
          <ul className="space-y-2.5 text-[0.95rem]">
            {[["About", "/about"], ["Services", "/services"], ["Projects", "/projects"], ["Insights", "/blog"], ["Book a consultation", "/booking"], ["Contact", "/contact"]].map(([l, h]) => (
              <li key={h}><Link href={h} className="hover:text-white">{l}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="mb-4 text-sm font-semibold text-white">Get in touch</p>
          <ul className="space-y-2.5 text-[0.95rem]">
            {s.contact.email && <li><a href={`mailto:${s.contact.email}`} className="hover:text-white">{s.contact.email}</a></li>}
            {s.contact.phone && <li><a href={`tel:${s.contact.phone.replace(/[^\d+]/g, "")}`} className="hover:text-white">{s.contact.phone}</a></li>}
            {wa && <li><a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp</a></li>}
            {s.contact.location && <li className="text-white/70">{s.contact.location}</li>}
          </ul>
          {socials.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {socials.map((l) => (
                <li key={l.label}><a href={l.href} target="_blank" rel="noopener noreferrer" className="link-u hover:text-white">{l.label}</a></li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-sm text-white/55 sm:flex-row sm:justify-between">
          <p>© {year} {s.identity.owner_name || s.identity.site_name}. All rights reserved.</p>
          <p>{s.identity.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
