import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { getFaqs, getLatestPosts, getProjects, getServices, getTestimonials } from "@/lib/content";
import { CtaBand, FaqList, ImageOrMark, Paragraphs, PostCard, ProjectCard, SectionHead, ServiceRows, TestimonialList } from "@/components/site/blocks";
import { jsonLd, pageMetadata, siteUrl } from "@/lib/seo";
import { socialLinks } from "@/components/site/footer";

export async function generateMetadata() {
  return pageMetadata({ path: "/" });
}

export default async function HomePage() {
  const s = await getSettings();
  const h = s.home;
  const [featuredServices, allServices, projects, testimonials, posts, faqs, url] = await Promise.all([
    getServices(true),
    getServices(),
    h.show_projects ? getProjects(true) : Promise.resolve([]),
    h.show_testimonials ? getTestimonials(true) : Promise.resolve([]),
    h.show_blog ? getLatestPosts(3) : Promise.resolve([]),
    h.show_faq ? getFaqs() : Promise.resolve([]),
    siteUrl(),
  ]);
  const services = featuredServices.length ? featuredServices : allServices.slice(0, 4);
  const heroImage = h.hero_image_url || s.identity.profile_image_url;

  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: s.identity.site_name,
    description: s.identity.site_description,
    url,
    email: s.contact.email || undefined,
    telephone: s.contact.phone || undefined,
    areaServed: ["Bangladesh", "Worldwide"],
    founder: { "@type": "Person", name: s.identity.owner_name, jobTitle: s.about.role },
    sameAs: socialLinks(s.contact).map((l) => l.href),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="container-x grid gap-12 pb-20 pt-16 md:grid-cols-12 md:gap-10 md:pb-28 md:pt-24">
          <div className="md:col-span-7 lg:col-span-8">
            <p className="hero-rise text-[0.95rem] text-muted">{s.identity.owner_name}, {s.identity.tagline}</p>
            <h1 className="t-display hero-rise-2 mt-6 max-w-[14ch] text-balance">{h.hero_heading}</h1>
            <p className="t-lead hero-rise-3 mt-8 max-w-xl">{h.hero_description}</p>
            <div className="hero-rise-3 mt-10 flex flex-wrap gap-4">
              <Link href={h.primary_cta_url || "/booking"} className="btn btn-primary">{h.primary_cta_label}</Link>
              <Link href={h.secondary_cta_url || "/services"} className="btn btn-ghost text-primary">{h.secondary_cta_label}</Link>
            </div>
          </div>
          <div className={`md:col-span-5 lg:col-span-4 ${heroImage ? "" : "hidden md:block"}`}>
            <div className="aspect-[4/5] overflow-hidden rounded-[2px] md:mt-4">
              <ImageOrMark src={heroImage} alt={s.identity.owner_name} label={heroImage ? undefined : s.identity.owner_name} />
            </div>
          </div>
        </div>
        <svg className="growth-line pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full md:h-32" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden>
          <path pathLength={1} d="M0 110 C 180 108, 260 92, 380 88 S 560 96, 660 70 S 860 40, 960 34 S 1120 12, 1200 6" fill="none" stroke="var(--accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </section>

      {/* About */}
      <section className="section">
        <div className="container-x grid gap-12 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-5">
            <h2 className="t-h2">{h.about_heading}</h2>
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <Paragraphs text={h.about_text} className="text-lg text-ink/85" />
            <Link href="/about" className="link-u mt-8 inline-block font-semibold text-primary">Read my story</Link>
          </div>
        </div>
      </section>

      {/* Services */}
      {services.length > 0 && (
        <section className="section bg-primary text-white">
          <div className="container-x">
            <SectionHead title={h.services_heading} intro={h.services_intro} href="/services" linkLabel="All services" dark />
            <ServiceRows services={services} />
          </div>
        </section>
      )}

      {/* Why work with me */}
      {h.why_items.length > 0 && (
        <section className="section">
          <div className="container-x">
            <SectionHead title={h.why_heading} />
            <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {h.why_items.map((w, i) => (
                <div key={i} className="border-t border-ink/20 pt-6">
                  <h3 className="text-lg font-semibold">{w.title}</h3>
                  <p className="mt-3 text-muted">{w.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Process (a real sequence, so it is numbered) */}
      {h.process_steps.length > 0 && (
        <section className="section border-y border-line bg-surface">
          <div className="container-x">
            <SectionHead title={h.process_heading} />
            <ol className="grid gap-10 md:grid-cols-4 md:gap-8">
              {h.process_steps.map((p, i) => (
                <li key={i} className="relative">
                  <span className="font-display text-5xl text-accent" aria-hidden>{i + 1}</span>
                  <h3 className="mt-4 text-lg font-semibold"><span className="sr-only">Step {i + 1}: </span>{p.title}</h3>
                  <p className="mt-2 text-muted">{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="section">
          <div className="container-x">
            <SectionHead title={h.projects_heading} href="/projects" linkLabel="All projects" />
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-3">
              {projects.slice(0, 3).map((p) => <ProjectCard key={p.id} p={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Achievements */}
      {h.show_achievements && h.achievements.length > 0 && (
        <section className="border-y border-line">
          <div className="container-x py-16">
            <h2 className="sr-only">{h.achievements_heading}</h2>
            <dl className="grid gap-10 sm:grid-cols-3">
              {h.achievements.map((a, i) => (
                <div key={i} className="flex flex-col">
                  <dt className="order-2 mt-2 text-muted">{a.text}</dt>
                  <dd className="order-1 font-display text-5xl text-primary md:text-6xl">{a.title}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="section">
          <div className="container-x">
            <SectionHead title={h.testimonials_heading} />
            <TestimonialList items={testimonials.slice(0, 3)} />
          </div>
        </section>
      )}

      {/* Blog */}
      {posts.length > 0 && (
        <section className="section border-t border-line bg-surface">
          <div className="container-x">
            <SectionHead title={h.blog_heading} href="/blog" linkLabel="All articles" />
            <div className="grid gap-12 md:grid-cols-3 md:gap-8">
              {posts.map((p) => <PostCard key={p.id} p={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="section">
          <div className="container-x grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4"><h2 className="t-h2">{h.faq_heading}</h2></div>
            <div className="md:col-span-8"><FaqList items={faqs} /></div>
          </div>
        </section>
      )}

      <CtaBand heading={h.final_cta_heading} text={h.final_cta_text} label={h.final_cta_label} href={h.final_cta_url} />
    </>
  );
}
