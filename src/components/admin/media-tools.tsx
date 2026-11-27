"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Check, ImagePlus, Loader2 } from "lucide-react";
import { uploadImage } from "./upload";

export function CopyUrl({ url }: { url: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" onClick={async () => { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 1500); }} className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold hover:bg-paper">
      {done ? <Check size={14} /> : <Copy size={14} />} {done ? "Copied" : "Copy link"}
    </button>
  );
}

export function MediaUploader() {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const router = useRouter();
  return (
    <div>
      <button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-semibold text-white">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />} {busy ? "Uploading…" : "Upload images"}
      </button>
      <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/x-icon" className="hidden"
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          setBusy(true); setMsg("");
          for (const f of files) {
            try { await uploadImage(f); } catch (err) { setMsg(`${f.name}: ${(err as Error).message}`); }
          }
          setBusy(false);
          router.refresh();
        }} />
      {msg && <p role="alert" className="mt-2 text-sm text-red-700">{msg}</p>}
    </div>
  );
}
