"use client";
import { submitWithoutReset } from "@/components/use-submit";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { updateAccount, type ActionState } from "@/app/admin/actions";

function F({ name, label, type = "text", def, errors, help, auto }: { name: string; label: string; type?: string; def?: string; errors?: Record<string, string>; help?: string; auto?: string }) {
  const e = errors?.[name];
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <input id={name} name={name} type={type} defaultValue={def} autoComplete={auto} className={`admin-input ${e ? "!border-red-700" : ""}`} />
      {(e || help) && <p className={`mt-1.5 text-sm ${e ? "text-red-700" : "text-muted"}`}>{e ?? help}</p>}
    </div>
  );
}

export function AccountForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(updateAccount, { ok: false, message: "" } as ActionState);
  return (
    <form onSubmit={submitWithoutReset(action)} className="space-y-6">
      {state.message && <p role="status" className={`rounded border p-3 ${state.ok ? "border-green-700/30 bg-green-50 text-green-900" : "border-red-700/30 bg-red-50 text-red-900"}`}>{state.message}</p>}
      <section className="grid gap-5 rounded-lg border border-line bg-white p-6 md:grid-cols-2">
        <h2 className="text-lg font-semibold md:col-span-2">Profile</h2>
        <F name="name" label="Name" def={name} errors={state.errors} auto="name" />
        <F name="email" label="Sign-in email" type="email" def={email} errors={state.errors} auto="username" />
      </section>
      <section className="grid gap-5 rounded-lg border border-line bg-white p-6 md:grid-cols-2">
        <h2 className="text-lg font-semibold md:col-span-2">Change password <span className="text-sm font-normal text-muted">(leave empty to keep your current password)</span></h2>
        <F name="new_password" label="New password" type="password" errors={state.errors} help="At least 10 characters, with letters and numbers." auto="new-password" />
        <F name="confirm_password" label="Type the new password again" type="password" errors={state.errors} auto="new-password" />
      </section>
      <section className="rounded-lg border border-line bg-white p-6">
        <F name="current_password" label="Current password (required to save)" type="password" errors={state.errors} auto="current-password" />
        <button className="btn btn-primary mt-5" disabled={pending}>{pending && <Loader2 size={18} className="animate-spin" />} Save account</button>
      </section>
    </form>
  );
}
