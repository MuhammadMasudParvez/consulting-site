"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Insights" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ siteName, logoUrl }: { siteName: string; logoUrl: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="container-x flex h-18 items-center justify-between gap-6 py-4">
        <Link href="/" className="flex items-center gap-3" aria-label={`${siteName}, home`}>
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={siteName} className="h-9 w-auto max-w-[180px] object-contain" />
          ) : (
            <span className="font-display text-[1.35rem] font-medium tracking-tight">{siteName}</span>
          )}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={isActive(n.href) ? "page" : undefined}
              className={`text-[0.95rem] transition-colors hover:text-primary ${isActive(n.href) ? "text-primary underline decoration-accent decoration-2 underline-offset-[10px]" : "text-ink/80"}`}
            >
              {n.label}
            </Link>
          ))}
          <Link href="/booking" className="btn btn-primary min-h-0 px-5 py-2.5">
            Book a consultation
          </Link>
        </nav>
        <button
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="fixed inset-x-0 top-[73px] bottom-0 z-40 overflow-y-auto bg-paper md:hidden">
          <ul className="container-x flex flex-col py-6">
            {NAV.map((n) => (
              <li key={n.href} className="border-b border-line">
                <Link href={n.href} className="block py-4 font-display text-2xl" aria-current={isActive(n.href) ? "page" : undefined}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li className="pt-8">
              <Link href="/booking" className="btn btn-primary w-full">Book a consultation</Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
