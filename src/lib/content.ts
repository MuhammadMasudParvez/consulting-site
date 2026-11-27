import "server-only";
import { cache } from "react";
import { all, first } from "@/lib/db";

export interface Service {
  id: number; slug: string; title: string; summary: string; description: string;
  benefits: string; deliverables: string; suitable_for: string; image_url: string;
  cta_label: string; cta_url: string; sort_order: number; is_published: number; is_featured: number;
}
export interface Project {
  id: number; slug: string; title: string; client_name: string; industry: string; cover_image_url: string;
  overview: string; problem: string; strategy: string; execution: string; results: string; project_date: string;
  sort_order: number; is_published: number; is_featured: number;
}
export interface Post {
  id: number; slug: string; title: string; excerpt: string; content_html: string; cover_image_url: string;
  category_id: number | null; category_name?: string | null; category_slug?: string | null;
  author_name: string; status: string; is_featured: number; seo_title: string; seo_description: string;
  reading_minutes: number; published_at: string | null; updated_at: string;
}
export interface Testimonial { id: number; client_name: string; designation: string; company: string; photo_url: string; quote: string; }
export interface Faq { id: number; question: string; answer: string; }
export interface Category { id: number; name: string; slug: string; description: string; }

const POST_COLS = `p.id, p.slug, p.title, p.excerpt, p.cover_image_url, p.category_id, p.author_name, p.status, p.is_featured,
  p.seo_title, p.seo_description, p.reading_minutes, p.published_at, p.updated_at, c.name AS category_name, c.slug AS category_slug`;
const PUBLISHED = "p.status = 'published' AND p.published_at <= strftime('%Y-%m-%dT%H:%M:%fZ','now')";

export const getServices = cache(async (featuredOnly = false) =>
  all<Service>(`SELECT * FROM services WHERE is_published = 1 ${featuredOnly ? "AND is_featured = 1" : ""} ORDER BY sort_order, id`),
);
export const getService = cache(async (slug: string) => first<Service>("SELECT * FROM services WHERE slug = ? AND is_published = 1", slug));

export const getProjects = cache(async (featuredOnly = false) =>
  all<Project>(`SELECT * FROM projects WHERE is_published = 1 ${featuredOnly ? "AND is_featured = 1" : ""} ORDER BY sort_order, project_date DESC, id`),
);
export const getProject = cache(async (slug: string) => first<Project>("SELECT * FROM projects WHERE slug = ? AND is_published = 1", slug));
export const getProjectImages = cache(async (projectId: number) =>
  all<{ id: number; image_url: string; caption: string }>("SELECT id, image_url, caption FROM project_images WHERE project_id = ? ORDER BY sort_order, id", projectId),
);

export const getTestimonials = cache(async (featuredOnly = false) =>
  all<Testimonial>(`SELECT * FROM testimonials WHERE is_published = 1 ${featuredOnly ? "AND is_featured = 1" : ""} ORDER BY sort_order, id`),
);
export const getFaqs = cache(async () => all<Faq>("SELECT id, question, answer FROM faqs WHERE is_published = 1 ORDER BY sort_order, id"));
export const getCategories = cache(async () => all<Category>("SELECT id, name, slug, description FROM blog_categories ORDER BY sort_order, name"));

export async function getPosts(opts: { q?: string; category?: string; page?: number; perPage?: number } = {}) {
  const perPage = opts.perPage ?? 9;
  const page = Math.max(1, opts.page ?? 1);
  const where: string[] = [PUBLISHED];
  const params: (string | number)[] = [];
  if (opts.q) {
    where.push("(p.title LIKE ? ESCAPE '\\' OR p.excerpt LIKE ? ESCAPE '\\')");
    const like = `%${opts.q.slice(0, 40).replace(/[\\%_]/g, (m) => "\\" + m)}%`;
    params.push(like, like);
  }
  if (opts.category) {
    where.push("c.slug = ?");
    params.push(opts.category);
  }
  const whereSql = where.join(" AND ");
  const [rows, count] = await Promise.all([
    all<Post>(
      `SELECT ${POST_COLS} FROM blog_posts p LEFT JOIN blog_categories c ON c.id = p.category_id WHERE ${whereSql} ORDER BY p.published_at DESC LIMIT ? OFFSET ?`,
      ...params, perPage, (page - 1) * perPage,
    ),
    first<{ n: number }>(`SELECT COUNT(*) AS n FROM blog_posts p LEFT JOIN blog_categories c ON c.id = p.category_id WHERE ${whereSql}`, ...params),
  ]);
  return { posts: rows, total: count?.n ?? 0, page, pages: Math.max(1, Math.ceil((count?.n ?? 0) / perPage)) };
}

export const getLatestPosts = cache(async (limit = 3) =>
  all<Post>(`SELECT ${POST_COLS} FROM blog_posts p LEFT JOIN blog_categories c ON c.id = p.category_id WHERE ${PUBLISHED} ORDER BY p.published_at DESC LIMIT ?`, limit),
);
export const getFeaturedPosts = cache(async (limit = 2) =>
  all<Post>(`SELECT ${POST_COLS} FROM blog_posts p LEFT JOIN blog_categories c ON c.id = p.category_id WHERE ${PUBLISHED} AND p.is_featured = 1 ORDER BY p.published_at DESC LIMIT ?`, limit),
);

export const getPost = cache(async (slug: string) =>
  first<Post>(`SELECT ${POST_COLS}, p.content_html FROM blog_posts p LEFT JOIN blog_categories c ON c.id = p.category_id WHERE p.slug = ? AND ${PUBLISHED}`, slug),
);

export async function getPostTags(postId: number) {
  return all<{ name: string; slug: string }>(
    "SELECT t.name, t.slug FROM blog_tags t JOIN blog_post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ? ORDER BY t.name",
    postId,
  );
}

export async function getRelatedPosts(post: Post, limit = 3) {
  return all<Post>(
    `SELECT ${POST_COLS} FROM blog_posts p LEFT JOIN blog_categories c ON c.id = p.category_id
     WHERE ${PUBLISHED} AND p.id != ? ORDER BY (p.category_id IS ?) DESC, p.published_at DESC LIMIT ?`,
    post.id, post.category_id, limit,
  );
}
