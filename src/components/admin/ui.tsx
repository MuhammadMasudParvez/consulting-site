import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export function PageHeader({ title, description, actions, back }: { title: string; description?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && <Link href={back.href} className="text-sm text-muted hover:text-primary">← {back.label}</Link>}
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="mb-6 flex items-center gap-3 rounded border border-green-700/30 bg-green-50 p-4 text-green-900">
      <CheckCircle2 size={20} /> <span>{children}</span>
    </div>
  );
}

export function StatusPill({ tone, children }: { tone: "green" | "gray" | "amber" | "blue" | "red"; children: React.ReactNode }) {
  const map = {
    green: "bg-green-100 text-green-900",
    gray: "bg-gray-200 text-gray-800",
    amber: "bg-amber-100 text-amber-900",
    blue: "bg-sky-100 text-sky-900",
    red: "bg-red-100 text-red-900",
  };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[tone]}`}>{children}</span>;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-ink/20 bg-white px-6 py-14 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {children && <div className="mt-2 text-muted">{children}</div>}
    </div>
  );
}

export function Pagination({ page, pages, makeHref }: { page: number; pages: number; makeHref: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
      {page > 1 ? <Link href={makeHref(page - 1)} className="rounded border border-line bg-white px-3 py-2 font-semibold">Previous</Link> : <span />}
      <span className="text-muted">Page {page} of {pages}</span>
      {page < pages ? <Link href={makeHref(page + 1)} className="rounded border border-line bg-white px-3 py-2 font-semibold">Next</Link> : <span />}
    </nav>
  );
}

export const btnPrimary = "inline-flex items-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90";
export const btnSecondary = "inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold hover:border-primary";
