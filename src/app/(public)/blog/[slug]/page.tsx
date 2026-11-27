import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getPostTags, getRelatedPosts } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { Img, PostCard } from "@/components/site/blocks";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const p = await getPost((await params).slug);
  if (!p) return {};
  return pageMetadata({
    title: p.seo_title || p.title,
    description: p.seo_description || p.excerpt,
    path: `/blog/${p.slug}`,
    image: p.cover_image_url,
    type: "article",
    publishedTime: p.published_at ?? undefined,
  });
}

export default async function PostPage({ params }: Props) {
  const p = await getPost((await params).slug);
  if (!p) notFound();
  const [tags, related, s, url] = await Promise.all([getPostTags(p.id), getRelatedPosts(p), getSettings(), absoluteUrl(`/blog/${p.slug}`)]);
  const author = p.author_name || s.identity.owner_name;
  const share = [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.title)}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${p.title} ${url}`)}` },
  ];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: p.title,
          description: p.excerpt,
          datePublished: p.published_at,
          dateModified: p.updated_at,
          author: { "@type": "Person", name: author },
          image: p.cover_image_url ? await absoluteUrl(p.cover_image_url) : undefined,
          mainEntityOfPage: url,
        })}
      />
      <article>
        <header className="container-x pb-10 pt-14 md:pt-20">
          <div className="mx-auto max-w-3xl">
            <p className="text-sm text-muted">
              <Link href="/blog" className="link-u">Insights</Link>
              {p.category_name && <> / <Link href={`/blog?category=${p.category_slug}`} className="link-u text-primary">{p.category_name}</Link></>}
            </p>
            <h1 className="t-h1 mt-5">{p.title}</h1>
            {p.excerpt && <p className="t-lead mt-6">{p.excerpt}</p>}
            <p className="mt-8 text-sm text-muted">
              By <span className="font-semibold text-ink">{author}</span>, <time dateTime={p.published_at ?? ""}>{formatDate(p.published_at)}</time>, {p.reading_minutes} min read
            </p>
          </div>
        </header>
        {p.cover_image_url && (
          <div className="container-x">
            <Img src={p.cover_image_url} alt="" eager className="mx-auto aspect-[16/8] w-full max-w-5xl rounded-[2px] object-cover" />
          </div>
        )}
        <div className="container-x py-14">
          <div className="prose-article mx-auto max-w-[42rem]" dangerouslySetInnerHTML={{ __html: p.content_html }} />
          <footer className="mx-auto mt-16 max-w-[42rem] border-t border-line pt-8">
            {tags.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Tags">
                {tags.map((t) => <li key={t.slug} className="rounded-[2px] bg-surface px-3 py-1 text-sm text-muted border border-line">{t.name}</li>)}
              </ul>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <span className="text-muted">Share:</span>
              {share.map((sh) => <a key={sh.label} href={sh.href} target="_blank" rel="noopener noreferrer" className="link-u font-semibold">{sh.label}</a>)}
            </div>
          </footer>
        </div>
      </article>
      {related.length > 0 && (
        <section className="border-t border-line bg-surface">
          <div className="container-x section">
            <h2 className="t-h2 mb-12">Related articles</h2>
            <div className="grid gap-12 md:grid-cols-3 md:gap-8">
              {related.map((r) => <PostCard key={r.id} p={r} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
