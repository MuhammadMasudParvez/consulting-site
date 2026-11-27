import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { SETTINGS_FORMS, type SettingsKey } from "@/lib/settings-schema";
import { AdminForm } from "@/components/admin/admin-form";
import { PageHeader } from "@/components/admin/ui";
import { saveSettingsAction } from "../../../actions";

export default async function SettingsPage({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin();
  const { key } = await params;
  if (!Object.prototype.hasOwnProperty.call(SETTINGS_FORMS, key)) notFound();
  const k = key as SettingsKey;
  const form = SETTINGS_FORMS[k];
  const s = await getSettings();
  const preview = k === "about" ? "/about" : k === "home" ? "/" : undefined;
  return (
    <>
      <PageHeader title={form.title} description={form.description} actions={preview ? <a href={preview} target="_blank" className="inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-4 py-2.5 text-sm font-semibold hover:border-primary">View page</a> : undefined} />
      <AdminForm action={saveSettingsAction.bind(null, k)} groups={form.groups} values={s[k] as Record<string, unknown>} />
    </>
  );
}
