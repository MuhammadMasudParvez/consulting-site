import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Faq, Post, Project, Service, Testimonial } from "@/lib/content";
import { formatDate } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

export function Img({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return <img src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" />;
}

/** Shown where an image has not been uploaded yet: a quiet brand block, never stock photography. */
export function ImageOrMark({ src, alt, className = "", label }: { src?: string; alt: string; className?: string; label?: string }) {
  if (src) return <Img src={src} alt={alt} className={`h-full w-full object-cover ${className}`} />;
  // Vary the line per item so repeated placeholders don't look identical
  let h = 0;
  for (const ch of label || alt) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const y1 = 150 + (h % 90), y2 = 120 + ((h >> 4) % 110), y3 = 40 + ((h >> 8) % 90);
  const d = `M0 ${y1 + 60} L${110 + (h % 60)} ${y1} L${200 + ((h >> 3) % 50)} ${y2 + 40} L400 ${y3}`;
  return (
    <div className={`relative flex h-full w-full items-end overflow-hidden bg-primary p-6 text-white/80 ${className}`} role="img" aria-label={alt}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <path d={d} transform="translate(0 40)" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      {label && <span className="relative font-display text-lg leading-snug">{label}</span>}
    </div>
  );
}

export function SectionHead({ title, intro, href, linkLabel, dark }: { title: string; intro?: string; href?: string; linkLabel?: string; dark?: boolean }) {
  return (
    <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h2 className="t-h2">{title}</h2>
        {intro && <p className={`mt-4 text-lg leading-relaxed ${dark ? "text-white/70" : "text-muted"}`}>{intro}</p>}
      </div>
      {href && (
        <Link href={href} className={`link-u shrink-0 text-[0.95rem] font-semibold ${dark ? "text-white" : "text-primary"}`}>
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

export function ServiceRows({ services }: { services: Service[] }) {
  return (
    <ul className="border-t border-current/15">
      {services.map((s) => (
        <li key={s.id} className="border-b border-current/15">
          <Link href={`/services/${s.slug}`} className="group grid gap-3 py-8 md:grid-cols-12 md:items-baseline md:gap-8">
            <h3 className="t-h3 md:col-span-5">{s.title}</h3>
            <p className="opacity-75 md:col-span-6">{s.summary}</p>
            <span className="hidden justify-self-end md:col-span-1 md:block" aria-hidden>
              <ArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" size={22} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ProjectCard({ p }: { p: Project }) {
  return (
    <Link href={`/projects/${p.slug}`} className="group block">
      <div className="aspect-[4/3] overflow-hidden rounded-[2px]">
        <ImageOrMark src={p.cover_image_url} alt={p.title} label={p.cover_image_url ? undefined : p.industry} className="transition-transform duration-500 group-hover:scale-[1.02]" />
      </div>
      <p className="mt-5 text-sm text-muted">{[p.industry, p.client_name].filter(Boolean).join(", ")}</p>
      <h3 className="t-h3 mt-1 group-hover:text-primary">{p.title}</h3>
    </Link>
  );
}

export function PostCard({ p, large }: { p: Post; large?: boolean }) {
  return (
    <article className="group">
      <Link href={`/blog/${p.slug}`} className="block">
        {p.cover_image_url && (
          <div className={`${large ? "aspect-[16/9]" : "aspect-[3/2]"} mb-5 overflow-hidden rounded-[2px]`}>
            <Img src={p.cover_image_url} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
          </div>
        )}
        <p className="text-sm text-muted">
          {p.category_name && <span className="text-primary">{p.category_name}</span>}
          {p.category_name && " / "}
          <time dateTime={p.published_at ?? ""}>{formatDate(p.published_at)}</time>
        </p>
        <h3 className={`${large ? "t-h2" : "t-h3"} mt-2 group-hover:text-primary`}>{p.title}</h3>
        <p className="mt-3 text-muted">{p.excerpt}</p>
        <p className="mt-3 text-sm text-muted">{p.reading_minutes} min read</p>
      </Link>
    </article>
  );
}

export function TestimonialList({ items }: { items: Testimonial[] }) {
  return (
    <div className="grid gap-12 md:grid-cols-3 md:gap-10">
      {items.map((t) => (
        <figure key={t.id} className="flex flex-col border-t-2 border-accent pt-8">
          <blockquote className="font-display text-xl leading-relaxed">“{t.quote}”</blockquote>
          <figcaption className="mt-auto flex items-center gap-4 pt-8">
            {t.photo_url && <Img src={t.photo_url} alt="" className="h-12 w-12 rounded-full object-cover" />}
            <span>
              <span className="block font-semibold">{t.client_name}</span>
              <span className="block text-sm text-muted">{[t.designation, t.company].filter(Boolean).join(", ")}</span>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="border-t border-line">
      {items.map((f) => (
        <details key={f.id} className="group border-b border-line">
          <summary className="flex items-start justify-between gap-6 py-6 text-lg font-semibold">
            <span>{f.question}</span>
            <Plus size={22} className="mt-1 shrink-0 text-accent transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <p className="max-w-3xl pb-6 text-muted whitespace-pre-line">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand({ heading, text, label, href }: { heading: string; text?: string; label: string; href: string }) {
  return (
    <section className="bg-primary text-white">
      <div className="container-x section grid gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <h2 className="t-h1">{heading}</h2>
          {text && <p className="mt-6 max-w-xl text-lg text-white/75">{text}</p>}
        </div>
        <div className="md:col-span-4 md:justify-self-end">
          <Link href={href || "/booking"} className="btn btn-accent">{label}</Link>
        </div>
      </div>
    </section>
  );
}

export function Paragraphs({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <div className={`space-y-5 ${className}`}>
      {parts.map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p}</p>
      ))}
    </div>
  );
}

export function PageHero({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="border-b border-line">
      <div className="container-x pb-14 pt-16 md:pb-20 md:pt-24">
        <h1 className="t-h1 max-w-4xl">{title}</h1>
        {intro && <p className="t-lead mt-6 max-w-2xl">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
