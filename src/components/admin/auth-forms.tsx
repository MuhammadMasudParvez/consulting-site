"use client";
import { submitWithoutReset } from "@/components/use-submit";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login, setupFirstAdmin, type ActionState } from "@/app/admin/actions";

const initial: ActionState = { ok: false, message: "" };

function Input({ name, label, type = "text", autoComplete, errors, help }: { name: string; label: string; type?: string; autoComplete?: string; errors?: Record<string, string>; help?: string }) {
  const err = errors?.[name];
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <input id={name} name={name} type={type} autoComplete={autoComplete} required className={`admin-input ${err ? "!border-red-700" : ""}`} aria-invalid={err ? true : undefined} aria-describedby={err || help ? `${name}-h` : undefined} />
      {(err || help) && <p id={`${name}-h`} className={`mt-1.5 text-sm ${err ? "text-red-700" : "text-muted"}`}>{err ?? help}</p>}
    </div>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-5">
      {state.message && <p role="alert" className="rounded border border-red-700/30 bg-red-50 p-3 text-sm text-red-900">{state.message}</p>}
      <Input name="email" label="Email" type="email" autoComplete="username" />
      <Input name="password" label="Password" type="password" autoComplete="current-password" />
      <button className="btn btn-primary w-full" disabled={pending}>{pending && <Loader2 size={18} className="animate-spin" />}{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

export function SetupForm() {
  const [state, action, pending] = useActionState(setupFirstAdmin, initial);
  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-5">
      {state.message && <p role="alert" className="rounded border border-red-700/30 bg-red-50 p-3 text-sm text-red-900">{state.message}</p>}
      <Input name="setup_code" label="Setup code" autoComplete="off" errors={state.errors} help="The code shown at the end of the deploy script." />
      <Input name="name" label="Your name" autoComplete="name" errors={state.errors} />
      <Input name="email" label="Email (you will sign in with this)" type="email" autoComplete="username" errors={state.errors} />
      <Input name="password" label="Choose a password" type="password" autoComplete="new-password" errors={state.errors} help="At least 10 characters, with letters and numbers." />
      <Input name="confirm_password" label="Type the password again" type="password" autoComplete="new-password" errors={state.errors} />
      <button className="btn btn-primary w-full" disabled={pending}>{pending && <Loader2 size={18} className="animate-spin" />}{pending ? "Creating account…" : "Create admin account"}</button>
    </form>
  );
}
