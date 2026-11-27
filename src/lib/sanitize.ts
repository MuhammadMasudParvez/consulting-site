import { FilterXSS } from "xss";

// Allow-list for rich text produced by the blog editor.
const filter = new FilterXSS({
  whiteList: {
    p: [], br: [], strong: [], b: [], em: [], i: [], u: [], s: [], code: [], pre: [],
    h2: [], h3: [], h4: [], blockquote: [], ul: [], ol: ["start"], li: [], hr: [],
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height"],
    figure: [], figcaption: [],
  },
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style", "iframe", "object", "embed"],
  onTagAttr(tag, name, value) {
    if ((tag === "a" && name === "href") || (tag === "img" && name === "src")) {
      const v = value.trim();
      const ok = v.startsWith("/") || /^https?:\/\//i.test(v) || (tag === "a" && /^(mailto:|tel:|#)/i.test(v));
      return ok ? `${name}="${v.replace(/"/g, "&quot;")}"` : "";
    }
    if (tag === "a" && name === "target") return 'target="_blank"';
    return undefined;
  },
});

export function sanitizeHtml(html: string): string {
  const clean = filter.process(html);
  // Make external links safe
  return clean.replace(/<a ([^>]*?)target="_blank"([^>]*)>/g, (m, a, b) => (m.includes("rel=") ? m : `<a ${a}target="_blank" rel="noopener noreferrer"${b}>`));
}
