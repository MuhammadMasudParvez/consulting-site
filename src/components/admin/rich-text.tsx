"use client";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { useRef, useState } from "react";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Minus, Quote, Redo2, Undo2, Unlink } from "lucide-react";
import { uploadImage } from "./upload";

function Btn({ onClick, active, label, children, disabled }: { onClick: () => void; active?: boolean; label: string; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onClick} disabled={disabled} aria-label={label} title={label} aria-pressed={active}
      className={`inline-flex h-9 w-9 items-center justify-center rounded ${active ? "bg-primary text-white" : "hover:bg-paper"} disabled:opacity-40`}>
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link address (https://…)", prev ?? "https://");
    if (url === null) return;
    if (!url || url === "https://") return editor.chain().focus().unsetLink().run();
    if (!/^(https?:\/\/|mailto:|\/)/.test(url)) return setErr("Links must start with https://, mailto: or /");
    setErr("");
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };
  const onImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    setErr("");
    try {
      const src = await uploadImage(f, { maxSide: 1600 });
      const alt = window.prompt("Describe the image for people who cannot see it (optional)") ?? "";
      editor.chain().focus().setImage({ src, alt }).run();
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="sticky top-0 z-10 border-b border-line bg-white">
      <div className="flex flex-wrap items-center gap-0.5 p-1.5">
        <Btn label="Heading" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={18} /></Btn>
        <Btn label="Subheading" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 size={18} /></Btn>
        <span className="mx-1 h-6 w-px bg-line" />
        <Btn label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}><Bold size={18} /></Btn>
        <Btn label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic size={18} /></Btn>
        <Btn label="Add link" active={editor.isActive("link")} onClick={setLink}><Link2 size={18} /></Btn>
        <Btn label="Remove link" disabled={!editor.isActive("link")} onClick={() => editor.chain().focus().unsetLink().run()}><Unlink size={18} /></Btn>
        <span className="mx-1 h-6 w-px bg-line" />
        <Btn label="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}><List size={18} /></Btn>
        <Btn label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered size={18} /></Btn>
        <Btn label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote size={18} /></Btn>
        <Btn label="Divider line" onClick={() => editor.chain().focus().setHorizontalRule().run()}><Minus size={18} /></Btn>
        <Btn label="Insert image" disabled={busy} onClick={() => file.current?.click()}>{busy ? <Loader2 size={18} className="animate-spin" /> : <ImagePlus size={18} />}</Btn>
        <span className="mx-1 h-6 w-px bg-line" />
        <Btn label="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}><Undo2 size={18} /></Btn>
        <Btn label="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}><Redo2 size={18} /></Btn>
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={onImage} />
      </div>
      {err && <p role="alert" className="px-3 pb-2 text-sm text-red-700">{err}</p>}
    </div>
  );
}

export function RichTextField({ name, label, value, error }: { name: string; label: string; value: string; error?: string }) {
  const [html, setHtml] = useState(value || "");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer" } } }),
      Image,
      Placeholder.configure({ placeholder: "Start writing your article…" }),
    ],
    content: value || "",
    editorProps: { attributes: { class: "prose-article min-h-[320px] px-5 py-4 outline-none", "aria-label": label } },
    onUpdate: ({ editor }) => setHtml(editor.getHTML()),
  });
  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <input type="hidden" name={name} value={html} />
      <div className={`overflow-hidden rounded border bg-white ${error ? "border-red-700" : "border-ink/20"} focus-within:border-primary`}>
        {editor ? <Toolbar editor={editor} /> : <div className="h-12 border-b border-line" />}
        <EditorContent editor={editor} />
      </div>
      {error ? <p className="mt-1.5 text-sm text-red-700">{error}</p> : <p className="mt-1.5 text-sm text-muted">Use “Heading” for section titles. Select text to make it bold or add a link.</p>}
    </div>
  );
}
