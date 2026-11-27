import Link from "next/link";
import { Search } from "lucide-react";
import { getCategories, getFeaturedPosts, getPosts } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { PageHero, PostCard } from "@/components/site/blocks";
import { pageMetadata } from "@/lib/seo";

type Props = { searchParams: Promise<{ q?: string; category?: string; page?: string }> };

export async function generateMetadata({ searchParams }: Props) {
  const sp = await searchParams;
  return pageMetadata({ title: "Insights", description: "Articles on business strategy, digital marketing and branding.", path: "/blog", noindex: Boolean(sp.q) });
}

export default async function BlogPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const category = (sp.category ?? "").slice(0, 80);
  const page = Number(sp.page) || 1;
  const filtering = Boolean(q || category || page > 1);
  const [s, cats, result, featured] = await Promise.all([
    getSettings(),
    getCategories(),
    getPosts({ q, category, page }),
    filtering ? Promise.resolve([]) : getFeaturedPosts(1),
  ]);
  const featuredIds = new Set(featured.map((f) => f.id));
  const list = result.posts.filter((p) => !featuredIds.has(p.id));
  const qs = (extra: Record<string, string | number>) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (category) u.set("category", category);
    for (const [k, v] of Object.entries(extra)) u.set(k, String(v));
    return `/blog?${u}`;
  };

  return (
    <>
      <PageHero title={s.home.blog_heading} intro="Practical thinking on strategy, marketing and building a brand.">
        <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Categories" className="flex flex-wrap gap-2">
            <Link href="/blog" className={`rounded-[2px] border px-4 py-2 text-sm ${!category ? "border-primary bg-primary text-white" : "border-line hover:border-ink/40"}`}>All</Link>
            {cats.map((c) => (
              <Link key={c.id} href={`/blog?category=${c.slug}`} className={`rounded-[2px] border px-4 py-2 text-sm ${category === c.slug ? "border-primary bg-primary text-white" : "border-line hover:border-ink/40"}`}>{c.name}</Link>
            ))}
          </nav>
          <form action="/blog" method="get" role="search" className="flex w-full max-w-sm items-center border-b border-ink/30 focus-within:border-primary">
            {category && <input type="hidden" name="category" value={category} />}
            <label htmlFor="blog-q" className="sr-only">Search articles</label>
            <input id="blog-q" name="q" defaultValue={q} placeholder="Search articles" className="w-full bg-transparent py-2 outline-none" />
            <button type="submit" aria-label="Search" className="p-2"><Search size={18} /></button>
          </form>
        </div>
      </PageHero>

      <section className="section">
        <div className="container-x">
          {featured.length > 0 && (
            <div className="mb-20 border-b border-line pb-20">
              <PostCard p={featured[0]} large />
            </div>
          )}
          {q && <p className="mb-10 text-muted">{result.total} result{result.total === 1 ? "" : "s"} for “{q}”</p>}
          {list.length === 0 && featured.length === 0 ? (
            <p className="text-muted">No articles found. <Link href="/blog" className="link-u text-primary">See all articles</Link></p>
          ) : (
            <div className="grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => <PostCard key={p.id} p={p} />)}
            </div>
          )}
          {result.pages > 1 && (
            <nav aria-label="Pagination" className="mt-20 flex items-center justify-between border-t border-line pt-8">
              {result.page > 1 ? <Link className="link-u" href={qs({ page: result.page - 1 })}>Newer articles</Link> : <span />}
              <span className="text-sm text-muted">Page {result.page} of {result.pages}</span>
              {result.page < result.pages ? <Link className="link-u" href={qs({ page: result.page + 1 })}>Older articles</Link> : <span />}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
