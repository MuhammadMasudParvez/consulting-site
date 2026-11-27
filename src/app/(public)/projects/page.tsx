import { getProjects } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { CtaBand, PageHero, ProjectCard } from "@/components/site/blocks";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata({ title: "Projects & case studies", description: "Selected consulting and marketing strategy projects.", path: "/projects" });
}

export default async function ProjectsPage() {
  const [projects, s] = await Promise.all([getProjects(), getSettings()]);
  return (
    <>
      <PageHero title={s.home.projects_heading} intro="Case studies showing the challenge, the strategy and what changed." />
      <section className="section">
        <div className="container-x">
          {projects.length === 0 ? (
            <p className="text-muted">Case studies will appear here soon.</p>
          ) : (
            <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => <ProjectCard key={p.id} p={p} />)}
            </div>
          )}
        </div>
      </section>
      <CtaBand heading={s.home.final_cta_heading} text={s.home.final_cta_text} label={s.home.final_cta_label} href={s.home.final_cta_url} />
    </>
  );
}
