import "server-only";
import { getDB } from "@/lib/cf";

export type Value = string | number | null;

/** All queries go through D1 prepared statements with bound parameters (no string-built SQL values). */
export async function all<T = Record<string, unknown>>(sql: string, ...params: Value[]): Promise<T[]> {
  const db = await getDB();
  const res = await db.prepare(sql).bind(...params).all<T>();
  return res.results ?? [];
}

export async function first<T = Record<string, unknown>>(sql: string, ...params: Value[]): Promise<T | null> {
  const db = await getDB();
  return (await db.prepare(sql).bind(...params).first<T>()) ?? null;
}

export async function run(sql: string, ...params: Value[]) {
  const db = await getDB();
  return db.prepare(sql).bind(...params).run();
}

export async function batch(statements: { sql: string; params?: Value[] }[]) {
  const db = await getDB();
  return db.batch(statements.map((s) => db.prepare(s.sql).bind(...(s.params ?? []))));
}

export function nowIso() {
  return new Date().toISOString();
}

/** Only allow known column/table identifiers to be interpolated. */
export function ident(name: string, allowed: readonly string[]): string {
  if (!allowed.includes(name)) throw new Error("Invalid identifier");
  return name;
}
