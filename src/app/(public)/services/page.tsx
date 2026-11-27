import Link from "next/link";
import { getServices } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { CtaBand, ImageOrMark, PageHero } from "@/components/site/blocks";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const s = await getSettings();
  return pageMetadata({ title: "Services", description: s.home.services_intro, path: "/services" });
}

export default async function ServicesPage() {
  const [services, s] = await Promise.all([getServices(), getSettings()]);
  return (
    <>
      <PageHero title={s.home.services_heading} intro={s.home.services_intro} />
      <section className="section">
        <div className="container-x space-y-20 md:space-y-28">
          {services.length === 0 && <p className="text-muted">Services will be listed here soon.</p>}
          {services.map((sv, i) => (
            <article key={sv.id} className="grid gap-8 md:grid-cols-12 md:gap-12">
              <div className={`md:col-span-5 ${i % 2 ? "md:order-2 md:col-start-8" : ""}`}>
                <div className="aspect-[4/3] overflow-hidden rounded-[2px]">
                  <ImageOrMark src={sv.image_url} alt={sv.title} label={sv.image_url ? undefined : sv.title} />
                </div>
              </div>
              <div className={`md:col-span-6 ${i % 2 ? "md:order-1" : "md:col-start-7"}`}>
                <h2 className="t-h2">{sv.title}</h2>
                <p className="mt-5 text-lg text-muted">{sv.summary}</p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <Link href={`/services/${sv.slug}`} className="btn btn-primary">See details</Link>
                  <Link href={sv.cta_url || "/booking"} className="btn btn-ghost text-primary">{sv.cta_label}</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <CtaBand heading={s.home.final_cta_heading} text={s.home.final_cta_text} label={s.home.final_cta_label} href={s.home.final_cta_url} />
    </>
  );
}
