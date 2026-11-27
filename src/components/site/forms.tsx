"use client";
import { submitWithoutReset } from "@/components/use-submit";
import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitBooking, submitContact, type FormState } from "@/app/actions/public";

const initial: FormState = { ok: false, message: "" };

function Field({ name, label, type = "text", required, errors, as, children, autoComplete, min }: {
  name: string; label: string; type?: string; required?: boolean; errors?: Record<string, string>;
  as?: "textarea" | "select"; children?: React.ReactNode; autoComplete?: string; min?: string;
}) {
  const err = errors?.[name];
  const cls = `mt-2 w-full rounded-[2px] border bg-surface px-4 py-3 text-base outline-none transition-colors focus:border-primary ${err ? "border-red-700" : "border-ink/20"}`;
  const common = { id: name, name, required, "aria-invalid": err ? true : undefined, "aria-describedby": err ? `${name}-err` : undefined, className: cls };
  return (
    <div>
      <label htmlFor={name} className="text-sm font-semibold">{label}{required && <span className="text-accent"> *</span>}</label>
      {as === "textarea" ? <textarea {...common} rows={5} /> : as === "select" ? <select {...common}>{children}</select> : <input {...common} type={type} autoComplete={autoComplete} min={min} />}
      {err && <p id={`${name}-err`} className="mt-1.5 text-sm text-red-800">{err}</p>}
    </div>
  );
}

function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

function Success({ message, followUp }: { message: string; followUp?: React.ReactNode }) {
  return (
    <div role="status" className="border-l-2 border-accent bg-surface p-8">
      <CheckCircle2 className="text-accent" size={32} aria-hidden />
      <p className="mt-4 text-lg">{message}</p>
      {followUp && <div className="mt-6 text-sm text-muted">{followUp}</div>}
    </div>
  );
}

export function ContactForm({ followUp }: { followUp?: React.ReactNode }) {
  const [state, action, pending] = useActionState(submitContact, initial);
  if (state.ok) return <Success message={state.message} followUp={followUp} />;
  return (
    <form onSubmit={submitWithoutReset(action)} className="relative grid gap-6" noValidate>
      <Honeypot />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="name" label="Your name" required errors={state.errors} autoComplete="name" />
        <Field name="email" label="Email" type="email" required errors={state.errors} autoComplete="email" />
        <Field name="phone" label="Phone or WhatsApp" type="tel" errors={state.errors} autoComplete="tel" />
        <Field name="subject" label="Subject" errors={state.errors} />
      </div>
      <Field name="message" label="Message" as="textarea" required errors={state.errors} />
      {state.message && !state.ok && <p role="alert" className="text-sm text-red-800">{state.message}</p>}
      <div><button className="btn btn-primary" disabled={pending}>{pending ? "Sending…" : "Send message"}</button></div>
    </form>
  );
}

export function BookingForm({ services, followUp }: { services: string[]; followUp?: React.ReactNode }) {
  const [state, action, pending] = useActionState(submitBooking, initial);
  if (state.ok) return <Success message={state.message} followUp={followUp} />;
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form onSubmit={submitWithoutReset(action)} className="relative grid gap-6" noValidate>
      <Honeypot />
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="name" label="Your name" required errors={state.errors} autoComplete="name" />
        <Field name="email" label="Email" type="email" required errors={state.errors} autoComplete="email" />
        <Field name="phone" label="Phone or WhatsApp" type="tel" required errors={state.errors} autoComplete="tel" />
        <Field name="company" label="Company name" errors={state.errors} autoComplete="organization" />
      </div>
      <Field name="service" label="Service you are interested in" as="select" errors={state.errors}>
        <option value="">Not sure yet</option>
        {services.map((s) => <option key={s} value={s}>{s}</option>)}
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field name="preferred_date" label="Preferred date" type="date" required min={today} errors={state.errors} />
        <Field name="preferred_time" label="Preferred time" as="select" required errors={state.errors}>
          <option value="">Choose a time</option>
          {["Morning (09:00 to 12:00)", "Afternoon (12:00 to 15:00)", "Late afternoon (15:00 to 18:00)", "Evening (18:00 to 21:00)", "Flexible"].map((t) => <option key={t}>{t}</option>)}
        </Field>
      </div>
      <Field name="message" label="What would you like to discuss?" as="textarea" errors={state.errors} />
      <p className="text-sm text-muted">Times are in Bangladesh time (GMT+6). If you are in another time zone, mention it in your message.</p>
      {state.message && !state.ok && <p role="alert" className="text-sm text-red-800">{state.message}</p>}
      <div><button className="btn btn-primary" disabled={pending}>{pending ? "Sending…" : "Send booking request"}</button></div>
    </form>
  );
}
