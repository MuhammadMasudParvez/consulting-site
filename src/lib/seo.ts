import "server-only";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { getSettings } from "@/lib/settings";

export async function siteUrl(): Promise<string> {
  const s = await getSettings();
  if (s.identity.site_url) return s.identity.site_url.replace(/\/+$/, "");
  const h = await headers();
  const host = h.get("host") ?? "localhost";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${await siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function pageMetadata(opts: {
  title?: string;
  description?: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  noindex?: boolean;
}): Promise<Metadata> {
  const s = await getSettings();
  const suffix = s.seo.title_suffix || s.identity.site_name;
  const title = opts.title ? `${opts.title} | ${suffix}` : `${s.identity.site_name} | ${s.identity.tagline}`;
  const description = (opts.description || s.seo.default_description || s.identity.site_description).slice(0, 300);
  const url = await absoluteUrl(opts.path);
  const imgPath = opts.image || s.seo.og_image_url || s.identity.profile_image_url;
  const images = imgPath ? [{ url: await absoluteUrl(imgPath) }] : undefined;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url,
      siteName: s.identity.site_name,
      type: opts.type ?? "website",
      images,
      ...(opts.publishedTime ? { publishedTime: opts.publishedTime } : {}),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description,
      images: images?.map((i) => i.url),
      site: s.seo.twitter_handle || undefined,
    },
  };
}

export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
