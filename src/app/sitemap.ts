export const dynamic = "force-dynamic";

import type { MetadataRoute } from "next";
import { all } from "@/lib/db";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await siteUrl();
  const [services, projects, posts] = await Promise.all([
    all<{ slug: string; updated_at: string }>("SELECT slug, updated_at FROM services WHERE is_published = 1"),
    all<{ slug: string; updated_at: string }>("SELECT slug, updated_at FROM projects WHERE is_published = 1"),
    all<{ slug: string; updated_at: string }>("SELECT slug, updated_at FROM blog_posts WHERE status = 'published' AND published_at <= strftime('%Y-%m-%dT%H:%M:%fZ','now')"),
  ]);
  const staticPages = ["", "/about", "/services", "/projects", "/blog", "/contact", "/booking"].map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 }));
  return [
    ...staticPages,
    ...services.map((s) => ({ url: `${base}/services/${s.slug}`, lastModified: s.updated_at, priority: 0.6 })),
    ...projects.map((s) => ({ url: `${base}/projects/${s.slug}`, lastModified: s.updated_at, priority: 0.5 })),
    ...posts.map((s) => ({ url: `${base}/blog/${s.slug}`, lastModified: s.updated_at, priority: 0.6 })),
  ];
}
