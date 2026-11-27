import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getEntity } from "@/lib/entities";
import { all, first } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { AdminForm } from "@/components/admin/admin-form";
import { ConfirmButton } from "@/components/admin/confirm";
import { Notice, PageHeader } from "@/components/admin/ui";
import { deleteEntity, saveEntity } from "../../../actions";
import { parseList } from "@/lib/utils";
import type { FieldGroup } from "@/lib/fields";

type Props = { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ created?: string }> };

const DEFAULTS: Record<string, Record<string, unknown>> = {
  services: { is_published: 1, cta_label: "Book a consultation", cta_url: "/booking" },
  projects: { is_published: 1 },
  testimonials: { is_published: 1 },
  faqs: { is_published: 1 },
  blog: { status: "draft" },
};

export default async function EntityEdit({ params, searchParams }: Props) {
  await requireAdmin();
  const { entity, id: rawId } = await params;
  const cfg = getEntity(entity);
  if (!cfg) notFound();
  const isNew = rawId === "new";
  const id = isNew ? null : Number(rawId);
  if (!isNew && (!Number.isInteger(id) || (id as number) <= 0)) notFound();

  let values: Record<string, unknown> = { ...(DEFAULTS[cfg.key] ?? {}) };
  if (id) {
    const row = await first<Record<string, unknown>>(`SELECT * FROM ${cfg.table} WHERE id = ?`, id);
    if (!row) notFound();
    values = { ...row };
  }

  // Convert DB representations into form values
  const fields = cfg.groups.flatMap((g) => g.fields);
  for (const f of fields) {
    if (f.type === "lines") values[f.name] = parseList(values[f.name]);
    if (f.type === "toggle") values[f.name] = Number(values[f.name] ?? 0) === 1;
  }

  let groups: FieldGroup[] = cfg.groups;
  if (cfg.key === "blog") {
    const [cats, tags, s] = await Promise.all([
      all<{ id: number; name: string }>("SELECT id, name FROM blog_categories ORDER BY sort_order, name"),
      id ? all<{ name: string }>("SELECT t.name FROM blog_tags t JOIN blog_post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ? ORDER BY t.name", id) : Promise.resolve([]),
      getSettings(),
    ]);
    values.tags = tags.map((t) => t.name).join(", ");
    values.published_at = typeof values.published_at === "string" ? values.published_at.slice(0, 10) : "";
    if (!values.author_name && isNew) values.author_name = s.identity.owner_name;
    groups = cfg.groups.map((g) => ({
      ...g,
      fields: g.fields.map((f) => (f.name === "category_id" ? { ...f, options: cats.map((c) => ({ value: String(c.id), label: c.name })) } : f)),
    }));
    values.category_id = values.category_id ? String(values.category_id) : "";
  }
  if (cfg.key === "projects" && id) {
    values.gallery = await all<{ url: string; caption: string }>("SELECT image_url AS url, caption FROM project_images WHERE project_id = ? ORDER BY sort_order, id", id);
  }

  const title = isNew ? `New ${cfg.singular}` : String(values[cfg.titleField] ?? cfg.singular);
  const sp = await searchParams;
  const live = !isNew && cfg.publicPath && (cfg.publish ? values[cfg.publish.column] === cfg.publish.on || values[cfg.publish.column] === true : true);

  return (
    <>
      {sp.created && <Notice>Created successfully. You can keep editing below.</Notice>}
      <PageHeader
        back={{ href: `/admin/${cfg.key}`, label: cfg.label }}
        title={title}
        actions={
          <>
            {live && cfg.publicPath && (
              <a href={cfg.publicPath(values)} target="_blank" className="inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold hover:border-primary"><ExternalLink size={16} /> View on website</a>
            )}
            {id && <ConfirmButton action={deleteEntity.bind(null, cfg.key, id)} title={`Delete this ${cfg.singular}?`} body={`“${title}” will be permanently deleted. This cannot be undone.`} />}
          </>
        }
      />
      <AdminForm action={saveEntity.bind(null, cfg.key, id)} groups={groups} values={values} submitLabel={isNew ? `Create ${cfg.singular}` : "Save changes"} />
      {isNew && <p className="mt-4 text-sm text-muted"><Link href={`/admin/${cfg.key}`} className="underline">Cancel</Link></p>}
    </>
  );
}
