import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getProjectImages } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { CtaBand, Img, ImageOrMark, Paragraphs } from "@/components/site/blocks";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) return {};
  return pageMetadata({ title: p.title, description: p.overview, path: `/projects/${p.slug}`, image: p.cover_image_url });
}

export default async function ProjectPage({ params }: Props) {
  const p = await getProject((await params).slug);
  if (!p) notFound();
  const [images, s] = await Promise.all([getProjectImages(p.id), getSettings()]);
  const facts = [
    ["Client", p.client_name],
    ["Industry", p.industry],
    ["Date", p.project_date],
  ].filter(([, v]) => v);
  const sections = [
    ["The challenge", p.problem],
    ["Strategy", p.strategy],
    ["Execution", p.execution],
    ["Results", p.results],
  ].filter(([, v]) => v);
  return (
    <>
      <section className="border-b border-line">
        <div className="container-x pb-12 pt-14 md:pt-20">
          <Link href="/projects" className="link-u text-sm text-muted">Projects</Link>
          <h1 className="t-h1 mt-4 max-w-4xl">{p.title}</h1>
          <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-4">
            {facts.map(([k, v]) => (
              <div key={k}><dt className="text-sm text-muted">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>
            ))}
          </dl>
        </div>
      </section>
      <div className="container-x pt-12">
        <div className="aspect-[16/8] overflow-hidden rounded-[2px]">
          <ImageOrMark src={p.cover_image_url} alt={p.title} label={p.cover_image_url ? undefined : p.industry} />
        </div>
      </div>
      <section className="section">
        <div className="container-x">
          <p className="max-w-3xl font-display text-2xl leading-snug md:text-3xl">{p.overview}</p>
          <div className="mt-20 grid gap-16">
            {sections.map(([title, text]) => (
              <div key={title} className="grid gap-6 md:grid-cols-12">
                <h2 className="t-h3 md:col-span-3">{title}</h2>
                <div className="measure text-lg md:col-span-8 md:col-start-5"><Paragraphs text={text} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {images.length > 0 && (
        <section className="pb-24">
          <div className="container-x">
            <h2 className="sr-only">Gallery</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {images.map((im) => (
                <figure key={im.id}>
                  <Img src={im.image_url} alt={im.caption || p.title} className="w-full rounded-[2px] object-cover" />
                  {im.caption && <figcaption className="mt-2 text-sm text-muted">{im.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand heading={s.home.final_cta_heading} text={s.home.final_cta_text} label={s.home.final_cta_label} href={s.home.final_cta_url} />
    </>
  );
}
