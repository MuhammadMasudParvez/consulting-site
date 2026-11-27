import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { getService, getServices } from "@/lib/content";
import { CtaBand, ImageOrMark, Paragraphs } from "@/components/site/blocks";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { parseList } from "@/lib/utils";
import { getSettings } from "@/lib/settings";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const sv = await getService((await params).slug);
  if (!sv) return {};
  return pageMetadata({ title: sv.title, description: sv.summary, path: `/services/${sv.slug}`, image: sv.image_url });
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div>
      <h2 className="t-h3">{title}</h2>
      <ul className="mt-6 space-y-3">
        {items.map((b) => (
          <li key={b} className="flex gap-3"><Check size={20} className="mt-1 shrink-0 text-accent" aria-hidden /><span>{b}</span></li>
        ))}
      </ul>
    </div>
  );
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const [sv, all, s] = await Promise.all([getService(slug), getServices(), getSettings()]);
  if (!sv) notFound();
  const others = all.filter((x) => x.id !== sv.id).slice(0, 3);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@type": "Service", name: sv.title, description: sv.summary, provider: { "@type": "Person", name: s.identity.owner_name } })} />
      <section className="border-b border-line">
        <div className="container-x grid gap-12 pb-16 pt-14 md:grid-cols-12 md:pb-20 md:pt-20">
          <div className="md:col-span-7">
            <Link href="/services" className="link-u text-sm text-muted">Services</Link>
            <h1 className="t-h1 mt-4">{sv.title}</h1>
            <p className="t-lead mt-6">{sv.summary}</p>
            <Link href={sv.cta_url || "/booking"} className="btn btn-primary mt-10">{sv.cta_label}</Link>
          </div>
          <div className="md:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-[2px]"><ImageOrMark src={sv.image_url} alt={sv.title} /></div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-x grid gap-16 md:grid-cols-12">
          <div className="md:col-span-7 text-lg measure"><Paragraphs text={sv.description} /></div>
          <div className="space-y-14 md:col-span-4 md:col-start-9">
            <ListBlock title="Benefits" items={parseList(sv.benefits)} />
            <ListBlock title="What you receive" items={parseList(sv.deliverables)} />
            <ListBlock title="Best suited for" items={parseList(sv.suitable_for)} />
          </div>
        </div>
      </section>
      {others.length > 0 && (
        <section className="border-t border-line bg-surface">
          <div className="container-x py-16">
            <h2 className="t-h3">Other services</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {others.map((o) => (
                <li key={o.id}><Link href={`/services/${o.slug}`} className="link-u text-lg">{o.title}</Link></li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <CtaBand heading={s.home.final_cta_heading} text={s.home.final_cta_text} label={sv.cta_label} href={sv.cta_url || "/booking"} />
    </>
  );
}
