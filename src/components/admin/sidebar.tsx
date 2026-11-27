"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Home, User, Briefcase, FolderKanban, Newspaper, Tags, Quote, HelpCircle, Mail, CalendarCheck,
  Images, Settings, Phone, Search, UserCog, LogOut, Menu, X, ExternalLink,
} from "lucide-react";

const GROUPS = [
  { title: "", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
  {
    title: "Inbox",
    items: [
      { href: "/admin/bookings", label: "Booking requests", icon: CalendarCheck, badge: "bookings" },
      { href: "/admin/contacts", label: "Messages", icon: Mail, badge: "contacts" },
    ],
  },
  {
    title: "Pages",
    items: [
      { href: "/admin/settings/home", label: "Homepage", icon: Home },
      { href: "/admin/settings/about", label: "About page", icon: User },
    ],
  },
  {
    title: "Content",
    items: [
      { href: "/admin/services", label: "Services", icon: Briefcase },
      { href: "/admin/projects", label: "Projects", icon: FolderKanban },
      { href: "/admin/blog", label: "Blog posts", icon: Newspaper },
      { href: "/admin/categories", label: "Blog categories", icon: Tags },
      { href: "/admin/testimonials", label: "Testimonials", icon: Quote },
      { href: "/admin/faqs", label: "FAQ", icon: HelpCircle },
      { href: "/admin/media", label: "Media library", icon: Images },
    ],
  },
  {
    title: "Settings",
    items: [
      { href: "/admin/settings/identity", label: "Website identity", icon: Settings },
      { href: "/admin/settings/contact", label: "Contact & social", icon: Phone },
      { href: "/admin/settings/seo", label: "Search & sharing", icon: Search },
      { href: "/admin/account", label: "My account", icon: UserCog },
    ],
  },
];

export function Sidebar({ siteName, userName, counts, logoutAction }: { siteName: string; userName: string; counts: Record<string, number>; logoutAction: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/"));

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="border-b border-white/10 px-5 py-5">
        <p className="truncate font-display text-lg text-white">{siteName}</p>
        <p className="text-xs text-white/60">Admin dashboard</p>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {GROUPS.map((g) => (
          <div key={g.title || "main"} className="mb-5">
            {g.title && <p className="mb-1.5 px-3 text-xs font-semibold text-white/45">{g.title}</p>}
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const n = "badge" in it && it.badge ? counts[it.badge] : 0;
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={active(it.href) ? "page" : undefined}
                      className={`flex items-center gap-3 rounded px-3 py-2 text-[0.92rem] ${active(it.href) ? "bg-white/12 text-white" : "text-white/75 hover:bg-white/6 hover:text-white"}`}
                    >
                      <it.icon size={18} aria-hidden />
                      <span className="flex-1">{it.label}</span>
                      {n > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white" aria-label={`${n} new`}>{n}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="space-y-1 border-t border-white/10 p-3">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded px-3 py-2 text-sm text-white/75 hover:bg-white/6 hover:text-white">
          <ExternalLink size={18} /> View website
        </a>
        <form action={logoutAction}>
          <button className="flex w-full items-center gap-3 rounded px-3 py-2 text-sm text-white/75 hover:bg-white/6 hover:text-white">
            <LogOut size={18} /> Sign out <span className="ml-auto truncate text-xs text-white/45">{userName}</span>
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-primary px-4 py-3 text-white lg:hidden">
        <span className="font-display text-lg">Admin</span>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-1"><Menu /></button>
      </div>
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-primary lg:block">{nav}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-primary">
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 p-1 text-white"><X /></button>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
