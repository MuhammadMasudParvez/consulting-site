"use client";
import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import type { Field } from "@/lib/fields";
import { uploadImage } from "./upload";

/* eslint-disable @next/next/no-img-element */

export function Label({ field, htmlFor }: { field: Pick<Field, "label" | "required">; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-ink">
      {field.label}
      {field.required && <span className="text-red-700"> *</span>}
    </label>
  );
}

export function Help({ text, error, id }: { text?: string; error?: string; id?: string }) {
  if (error) return <p id={id} className="mt-1.5 text-sm text-red-700">{error}</p>;
  if (!text) return null;
  return <p id={id} className="mt-1.5 text-sm text-muted">{text}</p>;
}

export function ImageField({ field, value, error }: { field: Field; value: string; error?: string }) {
  const [url, setUrl] = useState(value || "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const isIcon = field.name.includes("favicon");

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setMsg("");
    try {
      setUrl(await uploadImage(file, { maxSide: isIcon ? 512 : 1920 }));
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Label field={field} />
      <input type="hidden" name={field.name} value={url} />
      <div className="flex flex-wrap items-center gap-4 rounded border border-dashed border-ink/25 bg-paper p-3">
        <div className="flex h-20 w-28 shrink-0 items-center justify-center overflow-hidden rounded bg-white">
          {url ? <img src={url} alt="" className="h-full w-full object-contain" /> : <ImagePlus className="text-muted" aria-hidden />}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-3 py-2 text-sm font-semibold hover:border-primary">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
            {busy ? "Uploading…" : url ? "Replace image" : "Upload image"}
          </button>
          {url && (
            <button type="button" onClick={() => setUrl("")} className="inline-flex items-center gap-2 rounded px-3 py-2 text-sm text-red-700 hover:bg-red-50">
              <X size={16} /> Remove
            </button>
          )}
        </div>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/x-icon,.ico" className="hidden" onChange={onPick} />
      </div>
      {msg && <p role="alert" className="mt-1.5 text-sm text-red-700">{msg}</p>}
      <Help text={field.help ?? "JPG, PNG or WebP. Large photos are resized automatically."} error={error} />
    </div>
  );
}

type Row = Record<string, string>;

export function RepeaterField({ field, value, error }: { field: Field; value: Row[]; error?: string }) {
  const sub = field.fields ?? [];
  const [rows, setRows] = useState<Row[]>(Array.isArray(value) ? value : []);
  const update = (i: number, k: string, v: string) => setRows((r) => r.map((row, j) => (j === i ? { ...row, [k]: v } : row)));
  const move = (i: number, d: number) =>
    setRows((r) => {
      const n = [...r];
      const j = i + d;
      if (j < 0 || j >= n.length) return r;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  return (
    <div>
      <Label field={field} />
      <input type="hidden" name={field.name} value={JSON.stringify(rows)} />
      <div className="space-y-3">
        {rows.map((row, i) => (
          <div key={i} className="rounded border border-line bg-paper p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-muted">Item {i + 1}</span>
              <div className="flex gap-1">
                <button type="button" aria-label="Move up" onClick={() => move(i, -1)} className="rounded p-1.5 hover:bg-white"><ArrowUp size={16} /></button>
                <button type="button" aria-label="Move down" onClick={() => move(i, 1)} className="rounded p-1.5 hover:bg-white"><ArrowDown size={16} /></button>
                <button type="button" aria-label="Remove item" onClick={() => setRows((r) => r.filter((_, j) => j !== i))} className="rounded p-1.5 text-red-700 hover:bg-red-50"><Trash2 size={16} /></button>
              </div>
            </div>
            <div className="grid gap-3">
              {sub.map((s) => {
                const id = `${field.name}-${i}-${s.name}`;
                return (
                  <div key={s.name}>
                    <label htmlFor={id} className="mb-1 block text-xs font-semibold text-muted">{s.label}</label>
                    {s.type === "textarea" ? (
                      <textarea id={id} rows={2} className="admin-input" value={row[s.name] ?? ""} onChange={(e) => update(i, s.name, e.target.value)} />
                    ) : (
                      <input id={id} className="admin-input" value={row[s.name] ?? ""} onChange={(e) => update(i, s.name, e.target.value)} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRows((r) => [...r, Object.fromEntries(sub.map((s) => [s.name, ""]))])} className="mt-3 inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-3 py-2 text-sm font-semibold hover:border-primary">
        <Plus size={16} /> Add item
      </button>
      <Help text={field.help} error={error} />
    </div>
  );
}

export function GalleryField({ field, value }: { field: Field; value: { url: string; caption: string }[] }) {
  const [items, setItems] = useState(value ?? []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const input = useRef<HTMLInputElement>(null);
  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    setBusy(true);
    setMsg("");
    for (const f of files) {
      try {
        const url = await uploadImage(f);
        setItems((it) => [...it, { url, caption: "" }]);
      } catch (err) {
        setMsg(`${f.name}: ${(err as Error).message}`);
      }
    }
    setBusy(false);
  }
  const move = (i: number, d: number) =>
    setItems((r) => {
      const n = [...r];
      const j = i + d;
      if (j < 0 || j >= n.length) return r;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  return (
    <div>
      <Label field={field} />
      <input type="hidden" name={field.name} value={JSON.stringify(items)} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, i) => (
          <div key={it.url + i} className="rounded border border-line bg-paper p-2">
            <img src={it.url} alt="" className="aspect-[4/3] w-full rounded object-cover" />
            <input aria-label={`Caption for image ${i + 1}`} placeholder="Caption (optional)" className="admin-input mt-2" value={it.caption} onChange={(e) => setItems((r) => r.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))} />
            <div className="mt-2 flex justify-between">
              <div className="flex gap-1">
                <button type="button" aria-label="Move earlier" onClick={() => move(i, -1)} className="rounded p-1.5 hover:bg-white"><ArrowUp size={16} className="-rotate-90" /></button>
                <button type="button" aria-label="Move later" onClick={() => move(i, 1)} className="rounded p-1.5 hover:bg-white"><ArrowDown size={16} className="-rotate-90" /></button>
              </div>
              <button type="button" onClick={() => setItems((r) => r.filter((_, j) => j !== i))} className="inline-flex items-center gap-1 rounded px-2 py-1 text-sm text-red-700 hover:bg-red-50"><Trash2 size={14} /> Remove</button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="mt-3 inline-flex items-center gap-2 rounded border border-ink/20 bg-white px-3 py-2 text-sm font-semibold hover:border-primary">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />} {busy ? "Uploading…" : "Add images"}
      </button>
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={onPick} />
      {msg && <p role="alert" className="mt-1.5 text-sm text-red-700">{msg}</p>}
      <Help text="You can select several images at once." />
    </div>
  );
}

export function ToggleField({ field, value }: { field: Field; value: boolean }) {
  const [on, setOn] = useState(Boolean(value));
  return (
    <label className="flex cursor-pointer items-center gap-3 py-2">
      <input type="checkbox" name={field.name} checked={on} onChange={(e) => setOn(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className={`relative h-6 w-11 rounded-full transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${on ? "bg-primary" : "bg-ink/25"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : "translate-x-0.5"}`} />
      </span>
      <span className="text-sm font-semibold">{field.label}</span>
    </label>
  );
}

export function ColorField({ field, value, error }: { field: Field; value: string; error?: string }) {
  const [c, setC] = useState(value || "#000000");
  return (
    <div>
      <Label field={field} htmlFor={`f-${field.name}`} />
      <div className="flex items-center gap-3">
        <input type="color" aria-label={`${field.label} picker`} value={/^#[0-9a-fA-F]{6}$/.test(c) ? c : "#000000"} onChange={(e) => setC(e.target.value)} className="h-11 w-14 cursor-pointer rounded border border-line bg-white p-1" />
        <input id={`f-${field.name}`} name={field.name} value={c} onChange={(e) => setC(e.target.value)} className="admin-input max-w-[9rem] font-mono" />
      </div>
      <Help text={field.help} error={error} />
    </div>
  );
}
