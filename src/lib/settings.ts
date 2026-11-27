import "server-only";
import { cache } from "react";
import { all, run, nowIso } from "@/lib/db";
import { DEFAULTS, type Settings, type SettingsKey } from "@/lib/settings-schema";

/** Loads every settings group once per request and merges with defaults. */
export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await all<{ key: string; value: string }>("SELECT key, value FROM site_settings");
  const merged = structuredClone(DEFAULTS) as Settings;
  for (const row of rows) {
    if (!(row.key in merged)) continue;
    try {
      const parsed = JSON.parse(row.value);
      Object.assign(merged[row.key as SettingsKey], parsed);
    } catch {
      /* ignore corrupt row; defaults stay */
    }
  }
  return merged;
});

export async function saveSettings(key: SettingsKey, value: Record<string, unknown>) {
  await run(
    "INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
    key,
    JSON.stringify(value),
    nowIso(),
  );
}
