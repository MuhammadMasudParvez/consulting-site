import "server-only";
import { all } from "@/lib/db";

/** Returns the ids of media files referenced anywhere in the content or settings. */
export async function findUsedMedia(): Promise<Set<string>> {
  const chunks = await Promise.all([
    all<{ t: string }>("SELECT value AS t FROM site_settings"),
    all<{ t: string }>("SELECT image_url AS t FROM services"),
    all<{ t: string }>("SELECT cover_image_url AS t FROM projects"),
    all<{ t: string }>("SELECT image_url AS t FROM project_images"),
    all<{ t: string }>("SELECT cover_image_url || ' ' || content_html AS t FROM blog_posts"),
    all<{ t: string }>("SELECT photo_url AS t FROM testimonials"),
  ]);
  const used = new Set<string>();
  const re = /\/media\/([a-z0-9]+\.(?:webp|jpg|png|gif|ico))/g;
  for (const rows of chunks) for (const r of rows) for (const m of String(r.t ?? "").matchAll(re)) used.add(m[1]);
  return used;
}
