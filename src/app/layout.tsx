import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const HEX = /^#[0-9a-fA-F]{6}$/;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(await siteUrl()),
    title: s.identity.site_name,
    description: s.identity.site_description,
    icons: s.identity.favicon_url ? { icon: s.identity.favicon_url, apple: s.identity.favicon_url } : { icon: "/favicon.svg" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  return { themeColor: HEX.test(s.identity.color_primary) ? s.identity.color_primary : "#0F3D32", width: "device-width", initialScale: 1 };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const primary = HEX.test(s.identity.color_primary) ? s.identity.color_primary : "#0F3D32";
  const accent = HEX.test(s.identity.color_accent) ? s.identity.color_accent : "#B07A34";
  return (
    <html lang="en">
      <head>
        <style>{`:root{--primary:${primary};--accent:${accent};}`}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}
