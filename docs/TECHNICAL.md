# Technical reference (for developers)

## Stack
| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16.4 (App Router, Server Components, Server Actions), React 19, TypeScript | Required by brief |
| Adapter | `@opennextjs/cloudflare` 1.20 | Mature, full feature support (Server Actions, route handlers, middleware). Cloudflare now recommends vinext for *new* apps, but vinext is still beta; OpenNext was chosen for reliability and tested end-to-end in workerd. |
| Hosting | Cloudflare Workers Free + Static Assets | Zero cost |
| Database | Cloudflare D1 (binding `DB`) via prepared statements | SQLite, free. A thin typed query layer (`src/lib/db`) was chosen over Drizzle to keep the Worker bundle small and every query explicitly parameterised. |
| Media | Workers KV (binding `MEDIA`), metadata in D1 `media` table | R2 requires adding a payment method; KV does not. |
| Styling | Tailwind CSS 4, hand-written shadcn-style primitives, Lucide icons | No registry download needed |
| Rich text | Tiptap 3 (admin only, client-side), sanitised server-side with `xss` allow-list | |
| Fonts | Newsreader (display) + Manrope (body) via @fontsource, self-hosted | No Google Fonts request |
| Motion | CSS only (one hero sequence, respects `prefers-reduced-motion`) | Keeps client JS minimal; Framer Motion intentionally not used |

Worker bundle: ~0.9 MB gzip at the start of the build (limit on Free: 3 MB). Check with `npx wrangler deploy --dry-run --outdir /tmp/out`.

## Layout
```
src/app/(public)/…        public pages (home, about, services, projects, blog, contact, booking)
src/app/admin/login|setup  auth screens
src/app/admin/(panel)/…    protected CMS (layout calls requireAdmin())
src/app/admin/actions.ts   all admin Server Actions (each calls requireAdmin())
src/app/actions/public.ts  contact + booking Server Actions
src/app/api/admin/upload   image upload (auth + same-origin + magic-byte checks)
src/app/media/[id]         serves images from KV with immutable caching + Cache API
src/lib/entities.ts        declarative config driving generic CRUD for services/projects/blog/categories/testimonials/faqs
src/lib/settings-schema.ts settings groups (identity/contact/home/about/seo) + defaults + admin form definitions
migrations/                D1 SQL migrations (0001 schema, 0002 demo content)
scripts/deploy.mjs         idempotent provisioning + migrate + build + deploy + secrets (local or CI)
.github/workflows/         GitHub Actions deploy (Linux runner; avoids Windows build issues)
```

## Database
Tables: `admin_users`, `admin_sessions`, `site_settings` (JSON per group; replaces a `homepage_sections` table), `media`, `services`, `projects`, `project_images`, `blog_categories`, `blog_tags`, `blog_post_tags`, `blog_posts`, `testimonials`, `faqs`, `contact_submissions`, `booking_requests`, `activity_logs`, `rate_limits`. Foreign keys with cascades, unique slugs, indexes on list/sort columns, CHECK constraints on status enums.

New migration: add `migrations/0003_name.sql`; `npm run deploy` (or the workflow) applies it.

## Security
- Passwords: HMAC-SHA256 with secret `AUTH_PEPPER` → PBKDF2-SHA256, 30,000 iterations, 16-byte salt, constant-time compare. Iterations are capped by the Free plan's 10 ms CPU limit; the pepper (not in the DB) protects against offline cracking of a leaked DB. Raise `ITERATIONS` in `src/lib/auth/password.ts` on Workers Paid; old hashes stay valid.
- Sessions: 32-byte random token in `HttpOnly; Secure; SameSite=Lax` cookie; only its SHA-256 is stored; 7-day expiry; "sign out everywhere"; password change revokes other sessions.
- First admin: `/admin/setup` works only while `admin_users` is empty and requires the `SETUP_CODE` secret; insert is guarded with `WHERE NOT EXISTS`.
- Authorization: every admin page and Server Action calls `requireAdmin()` server-side. No middleware is relied on.
- CSRF: Server Actions verify Origin (Next.js built-in); upload route checks Origin == Host.
- Rate limits (D1, hashed IP): login 5/15 min, setup 5/15 min, contact 5/h, booking 5/h. Honeypot field on public forms.
- XSS: React escaping everywhere; rich text sanitised on save with an allow-list (no script/style/iframe, no event handlers, only http(s)/relative/mailto/tel URLs, external links get `rel=noopener`). JSON-LD escaped.
- Uploads: 4 MB cap, magic-byte sniffing (JPEG/PNG/GIF/WebP/ICO only; SVG rejected), random ids, served with `nosniff` and a sandboxing CSP.
- SQL: bound parameters only; identifiers come from a fixed allow-list.
- Headers: `X-Frame-Options: SAMEORIGIN`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`.

## Local development
```
npm install
cp .dev.vars.example .dev.vars
npm run dev:setup            # local D1 tables + demo content
npm run preview              # build and run in the real Workers runtime at http://localhost:8787
```
Open http://localhost:8787/admin/setup and use the SETUP_CODE from `.dev.vars`.

## Tests performed (local workerd via `wrangler dev`)
38 end-to-end browser checks (Playwright) passed: setup code and password policy, setup lock after first admin, login/logout, protected routes, wrong password, login rate-limit lockout, settings save + validation, image upload + WebP compression + serving, homepage repeater edits visible publicly, service create/publish toggle/reorder/delete, blog create/publish/draft hiding, tags/categories, server-side XSS stripping, project gallery, SVG and cross-origin upload rejection, contact and booking validation + submission, visitor blocked from admin, dashboard counts, booking status/notes/search/filter, unread filter and auto-read, Calendly embed + WhatsApp link, media library, no client JS errors. Backup and image restore scripts were tested against local storage; the deploy script was tested against a mocked Wrangler.

Not testable from the build environment (no Cloudflare account): a real deployment, real CPU-time measurements on Cloudflare's edge, and loading the live Calendly widget.
