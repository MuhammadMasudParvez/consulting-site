import { getEnv } from "@/lib/cf";

// Serves uploaded images from Workers KV, with long browser/CDN caching.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9]{10,40}\.(webp|jpg|png|gif|ico)$/.test(id)) return new Response("Not found", { status: 404 });

  const cache = (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default;
  const cacheKey = new Request(new URL(`/media/${id}`, request.url).toString());
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) return hit;
  }

  const env = await getEnv();
  const { value, metadata } = await env.MEDIA.getWithMetadata<{ contentType?: string }>(id, { type: "arrayBuffer", cacheTtl: 86400 });
  if (!value) return new Response("Not found", { status: 404 });
  const res = new Response(value as ArrayBuffer, {
    headers: {
      "Content-Type": metadata?.contentType ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
  if (cache) await cache.put(cacheKey, res.clone());
  return res;
}
