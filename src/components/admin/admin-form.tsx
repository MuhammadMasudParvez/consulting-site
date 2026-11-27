"use client";
import { submitWithoutReset } from "@/components/use-submit";
import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import type { FieldGroup, Field } from "@/lib/fields";
import type { ActionState } from "@/app/admin/actions";
import { ColorField, GalleryField, Help, ImageField, Label, RepeaterField, ToggleField } from "./fields";
import dynamic from "next/dynamic";

const RichTextField = dynamic(() => import("./rich-text").then((m) => m.RichTextField), {
  ssr: false,
  loading: () => <div className="h-80 animate-pulse rounded border border-line bg-white" />,
});

const initial: ActionState = { ok: false, message: "" };

function toText(v: unknown): string {
  if (v === null || v === undefined) return "";
  return String(v);
}

function FieldInput({ field, value, error }: { field: Field; value: unknown; error?: string }) {
  const id = `f-${field.name}`;
  const describedBy = error || field.help ? `${id}-help` : undefined;
  const common = { id, name: field.name, required: field.required, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy, className: `admin-input ${error ? "!border-red-700" : ""}` };
  switch (field.type) {
    case "image":
      return <ImageField field={field} value={toText(value)} error={error} />;
    case "repeater":
      return <RepeaterField field={field} value={(value as Record<string, string>[]) ?? []} error={error} />;
    case "gallery":
      return <GalleryField field={field} value={(value as { url: string; caption: string }[]) ?? []} />;
    case "toggle":
      return <ToggleField field={field} value={Boolean(value)} />;
    case "color":
      return <ColorField field={field} value={toText(value)} error={error} />;
    case "richtext":
      return <RichTextField name={field.name} label={field.label} value={toText(value)} error={error} />;
  }
  let input: React.ReactNode;
  if (field.type === "textarea" || field.type === "lines") {
    const text = Array.isArray(value) ? value.join("\n") : toText(value);
    const rows = field.type === "lines" ? 5 : (field.max ?? 0) > 1500 ? 8 : 4;
    input = <textarea {...common} rows={rows} defaultValue={text} maxLength={field.max} />;
  } else if (field.type === "select") {
    input = (
      <select {...common} defaultValue={toText(value)}>
        {field.name === "category_id" && <option value="">No category</option>}
        {field.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else {
    const type = { url: "url", email: "email", number: "number", date: "date", month: "month" }[field.type as string] ?? "text";
    input = <input {...common} type={type} defaultValue={toText(value)} maxLength={field.max} placeholder={field.placeholder} />;
  }
  return (
    <div>
      <Label field={field} htmlFor={id} />
      {input}
      <Help id={`${id}-help`} text={field.help} error={error} />
    </div>
  );
}

export function AdminForm({
  action,
  groups,
  values,
  submitLabel = "Save changes",
  extra,
}: {
  action: (state: ActionState, fd: FormData) => Promise<ActionState>;
  groups: FieldGroup[];
  values: Record<string, unknown>;
  submitLabel?: string;
  extra?: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, initial);
  const router = useRouter();
  const banner = useRef<HTMLDivElement>(null);
  const dirty = useRef(false);

  useEffect(() => {
    if (state.redirectTo) router.push(state.redirectTo);
    else if (state.message) banner.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (state.ok) dirty.current = false;
  }, [state, router]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  return (
    <form onChange={() => (dirty.current = true)} onSubmit={(e) => { dirty.current = false; submitWithoutReset(formAction)(e); }} className="space-y-6" noValidate>
      <div ref={banner} aria-live="polite">
        {state.message && (
          <div className={`flex items-start gap-3 rounded border p-4 ${state.ok ? "border-green-700/30 bg-green-50 text-green-900" : "border-red-700/30 bg-red-50 text-red-900"}`}>
            {state.ok ? <CheckCircle2 size={20} className="mt-0.5 shrink-0" /> : <AlertCircle size={20} className="mt-0.5 shrink-0" />}
            <p>{state.message}</p>
          </div>
        )}
      </div>
      {groups.map((g) => (
        <section key={g.title} className="rounded-lg border border-line bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold">{g.title}</h2>
          {g.description && <p className="mt-1 text-sm text-muted">{g.description}</p>}
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.name} className={f.half ? "" : "md:col-span-2"}>
                <FieldInput field={f} value={values[f.name]} error={state.errors?.[f.name]} />
              </div>
            ))}
          </div>
        </section>
      ))}
      {extra}
      <div className="sticky bottom-0 z-10 -mx-4 flex items-center gap-4 border-t border-line bg-paper/95 px-4 py-4 backdrop-blur sm:mx-0 sm:rounded-lg sm:border sm:px-5">
        <button className="btn btn-primary min-h-11" disabled={pending}>
          {pending && <Loader2 size={18} className="animate-spin" />}
          {pending ? "Saving…" : submitLabel}
        </button>
        <span className="text-sm text-muted">Changes go live as soon as you save.</span>
      </div>
    </form>
  );
}
