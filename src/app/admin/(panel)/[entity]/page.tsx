import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Search, Star, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getEntity } from "@/lib/entities";
import { all, first, type Value } from "@/lib/db";
import { Empty, Notice, PageHeader, Pagination, StatusPill, btnPrimary } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm";
import { deleteEntity, moveEntity, toggleFeatured, togglePublish } from "../../actions";
import { formatDate } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

type Props = { params: Promise<{ entity: string }>; searchParams: Promise<{ q?: string; status?: string; page?: string; deleted?: string }> };
const PER_PAGE = 25;

export default async function EntityList({ params, searchParams }: Props) {
  await requireAdmin();
  const cfg = getEntity((await params).entity);
  if (!cfg) notFound();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const status = sp.status ?? "";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: string[] = [];
  const args: Value[] = [];
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (m) => "\\" + m)}%`;
    where.push(`(${cfg.search.map((c) => `${c} LIKE ? ESCAPE '\\'`).join(" OR ")})`);
    cfg.search.forEach(() => args.push(like));
  }
  if (cfg.publish && (status === "on" || status === "off")) {
    where.push(`${cfg.publish.column} = ?`);
    args.push(status === "on" ? cfg.publish.on : cfg.publish.off);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const [rows, count] = await Promise.all([
    all<Record<string, unknown>>(`SELECT * FROM ${cfg.table} ${whereSql} ORDER BY ${cfg.defaultOrder} LIMIT ? OFFSET ?`, ...args, PER_PAGE, (page - 1) * PER_PAGE),
    first<{ n: number }>(`SELECT COUNT(*) AS n FROM ${cfg.table} ${whereSql}`, ...args),
  ]);
  const total = count?.n ?? 0;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const canReorder = cfg.orderable && !q && !status;
  const href = (p: number) => `/admin/${cfg.key}?${new URLSearchParams({ ...(q && { q }), ...(status && { status }), page: String(p) })}`;

  return (
    <>
      {sp.deleted && <Notice>Deleted.</Notice>}
      <PageHeader title={cfg.label} description={cfg.description} actions={<Link href={`/admin/${cfg.key}/new`} className={btnPrimary}><Plus size={16} /> Add {cfg.singular}</Link>} />

      <form className="mb-4 flex flex-col gap-3 sm:flex-row" role="search">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
          <label htmlFor="q" className="sr-only">Search</label>
          <input id="q" name="q" defaultValue={q} placeholder={`Search ${cfg.label.toLowerCase()}`} className="admin-input !pl-9" />
        </div>
        {cfg.publish && (
          <select name="status" defaultValue={status} aria-label="Filter by status" className="admin-input sm:max-w-[12rem]">
            <option value="">All</option>
            <option value="on">{cfg.publish.onLabel}</option>
            <option value="off">{cfg.publish.offLabel}</option>
          </select>
        )}
        <button className="rounded border border-ink/20 bg-white px-4 py-2 text-sm font-semibold">Apply</button>
      </form>

      {rows.length === 0 ? (
        <Empty title={q || status ? "Nothing matches your search" : `No ${cfg.label.toLowerCase()} yet`}>
          {!q && !status && <Link href={`/admin/${cfg.key}/new`} className="text-primary underline">Add the first {cfg.singular}</Link>}
        </Empty>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-paper text-xs text-muted">
              <tr>
                {canReorder && <th className="w-20 px-3 py-3 font-semibold">Order</th>}
                {cfg.columns.map((c) => <th key={c.name} className="px-3 py-3 font-semibold">{c.label}</th>)}
                <th className="px-3 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r, idx) => {
                const id = Number(r.id);
                const published = cfg.publish ? r[cfg.publish.column] === cfg.publish.on : true;
                const title = String(r[cfg.titleField] ?? "");
                return (
                  <tr key={id} className="align-middle hover:bg-paper/60">
                    {canReorder && (
                      <td className="px-3 py-2">
                        <div className="flex">
                          <form action={moveEntity.bind(null, cfg.key, id, "up")}><button disabled={idx === 0 && page === 1} aria-label={`Move ${title} up`} className="rounded p-1.5 hover:bg-paper disabled:opacity-30"><ArrowUp size={16} /></button></form>
                          <form action={moveEntity.bind(null, cfg.key, id, "down")}><button disabled={idx === rows.length - 1 && page === pages} aria-label={`Move ${title} down`} className="rounded p-1.5 hover:bg-paper disabled:opacity-30"><ArrowDown size={16} /></button></form>
                        </div>
                      </td>
                    )}
                    {cfg.columns.map((c) => {
                      const v = r[c.name];
                      if (c.kind === "image")
                        return <td key={c.name} className="w-16 px-3 py-2">{v ? <img src={String(v)} alt="" className="h-10 w-14 rounded object-cover" /> : <div className="h-10 w-14 rounded bg-paper" />}</td>;
                      if (c.kind === "status")
                        return (
                          <td key={c.name} className="px-3 py-2">
                            <StatusPill tone={published ? "green" : "gray"}>{published ? cfg.publish?.onLabel : cfg.publish?.offLabel}</StatusPill>
                            {cfg.featured && r.is_featured ? <StatusPill tone="amber">Featured</StatusPill> : null}
                          </td>
                        );
                      if (c.kind === "date") return <td key={c.name} className="whitespace-nowrap px-3 py-2 text-muted">{formatDate(String(v ?? ""), { day: "numeric", month: "short", year: "numeric" }) || "—"}</td>;
                      return (
                        <td key={c.name} className="px-3 py-2">
                          {c.name === cfg.titleField ? <Link href={`/admin/${cfg.key}/${id}`} className="font-semibold hover:text-primary">{String(v ?? "")}</Link> : <span className="text-muted">{String(v ?? "")}</span>}
                        </td>
                      );
                    })}
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-end gap-1">
                        {cfg.publish && (
                          <form action={togglePublish.bind(null, cfg.key, id)}>
                            <button title={published ? "Hide from website" : "Publish"} aria-label={published ? `Unpublish ${title}` : `Publish ${title}`} className="rounded p-2 hover:bg-paper">{published ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                          </form>
                        )}
                        {cfg.featured && (
                          <form action={toggleFeatured.bind(null, cfg.key, id)}>
                            <button title={r.is_featured ? "Remove from featured" : "Mark as featured"} aria-label={r.is_featured ? `Unfeature ${title}` : `Feature ${title}`} className="rounded p-2 hover:bg-paper">
                              <Star size={16} className={r.is_featured ? "fill-accent text-accent" : ""} />
                            </button>
                          </form>
                        )}
                        {cfg.publicPath && published && <a href={cfg.publicPath(r)} target="_blank" title="View on website" aria-label={`View ${title} on the website`} className="rounded p-2 hover:bg-paper"><ExternalLink size={16} /></a>}
                        <Link href={`/admin/${cfg.key}/${id}`} title="Edit" aria-label={`Edit ${title}`} className="rounded p-2 hover:bg-paper"><Pencil size={16} /></Link>
                        <ConfirmButton action={deleteEntity.bind(null, cfg.key, id)} title={`Delete this ${cfg.singular}?`} body={`“${title}” will be permanently deleted. This cannot be undone.`} className="rounded p-2 text-red-700 hover:bg-red-50">
                          <span className="sr-only">Delete {title}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
                        </ConfirmButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={pages} makeHref={href} />
    </>
  );
}
