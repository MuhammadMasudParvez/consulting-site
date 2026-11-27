import { getSettings } from "@/lib/settings";
import { CtaBand, ImageOrMark, Paragraphs } from "@/components/site/blocks";
import { jsonLd, pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const s = await getSettings();
  return pageMetadata({ title: "About", description: s.about.intro, path: "/about", image: s.about.profile_image_url });
}

export default async function AboutPage() {
  const s = await getSettings();
  const a = s.about;
  const photo = a.profile_image_url || s.identity.profile_image_url;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({ "@context": "https://schema.org", "@type": "Person", name: a.name, jobTitle: a.role, description: a.intro, knowsAbout: a.expertise })} />
      <section className="border-b border-line">
        <div className="container-x grid gap-12 pb-16 pt-16 md:grid-cols-12 md:pb-24 md:pt-24">
          <div className="md:col-span-7">
            <p className="text-muted">{a.role}</p>
            <h1 className="t-h1 mt-4">{a.name}</h1>
            <p className="t-lead mt-8 max-w-xl">{a.intro}</p>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <div className="aspect-[4/5] overflow-hidden rounded-[2px]">
              <ImageOrMark src={photo} alt={a.name} label={photo ? undefined : a.name} />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-16 md:grid-cols-12">
          <div className="md:col-span-3"><h2 className="t-h3">Biography</h2></div>
          <div className="md:col-span-8 md:col-start-5 measure text-lg"><Paragraphs text={a.biography} /></div>
          <div className="md:col-span-3"><h2 className="t-h3">My story</h2></div>
          <div className="md:col-span-8 md:col-start-5 measure text-lg"><Paragraphs text={a.story} /></div>
          <div className="md:col-span-3"><h2 className="t-h3">Philosophy</h2></div>
          <div className="md:col-span-8 md:col-start-5">
            <p className="font-display text-2xl leading-snug md:text-3xl">{a.philosophy}</p>
          </div>
        </div>
      </section>

      <section className="section border-y border-line bg-surface">
        <div className="container-x grid gap-14 md:grid-cols-2">
          <div>
            <h2 className="t-h2">Expertise</h2>
            <ul className="mt-8 border-t border-line">
              {a.expertise.map((e) => <li key={e} className="border-b border-line py-4 text-lg">{e}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="t-h2">Skills</h2>
            <ul className="mt-8 flex flex-wrap gap-3">
              {a.skills.map((e) => <li key={e} className="rounded-[2px] border border-line px-4 py-2">{e}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-14 md:grid-cols-2">
          <div className="border-l-2 border-accent pl-6">
            <h2 className="t-h3">Mission</h2>
            <p className="mt-4 text-lg text-ink/85 whitespace-pre-line">{a.mission}</p>
          </div>
          <div className="border-l-2 border-accent pl-6">
            <h2 className="t-h3">Vision</h2>
            <p className="mt-4 text-lg text-ink/85 whitespace-pre-line">{a.vision}</p>
          </div>
        </div>
        {a.approach.length > 0 && (
          <div className="container-x mt-24">
            <h2 className="t-h2">How I work</h2>
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {a.approach.map((x, i) => (
                <div key={i} className="border-t border-ink/20 pt-6">
                  <h3 className="text-lg font-semibold">{x.title}</h3>
                  <p className="mt-3 text-muted">{x.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <CtaBand heading={a.cta_heading} text={a.cta_text} label="Book a consultation" href="/booking" />
    </>
  );
}
