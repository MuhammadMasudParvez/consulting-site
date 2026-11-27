import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSettings } from "@/lib/settings";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

const HEX = /^#[0-9a-fA-F]{6}$/;

// Browser translation (e.g. Google Translate into Bangla) wraps page text in extra <font> tags.
// React then cannot find the text it expects and the page crashes with
// "Failed to execute 'insertBefore' on 'Node'". This small guard lets React continue safely.
const TRANSLATE_GUARD = `(function(){if(typeof Node!=="function"||!Node.prototype)return;var r=Node.prototype.removeChild;Node.prototype.removeChild=function(c){if(c.parentNode!==this){return c}return r.apply(this,arguments)};var i=Node.prototype.insertBefore;Node.prototype.insertBefore=function(n,ref){if(ref&&ref.parentNode!==this){return i.call(this,n,null)}return i.apply(this,arguments)}})();`;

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
        <script dangerouslySetInnerHTML={{ __html: TRANSLATE_GUARD }} />
        <style>{`:root{--primary:${primary};--accent:${accent};}`}</style>
      </head>
      <body>{children}</body>
    </html>
  );
}
