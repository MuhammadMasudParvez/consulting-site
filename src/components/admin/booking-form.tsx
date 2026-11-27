"use client";
import { submitWithoutReset } from "@/components/use-submit";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import type { ActionState } from "@/app/admin/actions";
import { BOOKING_STATUS_LABEL } from "@/lib/labels";

export function BookingUpdateForm({ action, status, notes }: { action: (s: ActionState, fd: FormData) => Promise<ActionState>; status: string; notes: string }) {
  const [state, formAction, pending] = useActionState(action, { ok: false, message: "" });
  return (
    <form onSubmit={submitWithoutReset(formAction)} className="rounded-lg border border-line bg-white p-6">
      <h2 className="font-semibold">Status and notes</h2>
      <label htmlFor="status" className="mt-4 block text-sm font-semibold">Status</label>
      <select id="status" name="status" defaultValue={status} className="admin-input mt-1.5">
        {Object.entries(BOOKING_STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <label htmlFor="internal_notes" className="mt-4 block text-sm font-semibold">Internal notes</label>
      <textarea id="internal_notes" name="internal_notes" rows={6} defaultValue={notes} maxLength={5000} className="admin-input mt-1.5" />
      <p className="mt-1 text-xs text-muted">Only visible to you.</p>
      <button className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-primary px-4 py-2.5 text-sm font-semibold text-white" disabled={pending}>
        {pending && <Loader2 size={16} className="animate-spin" />} Save
      </button>
      {state.message && <p role="status" className={`mt-3 text-sm ${state.ok ? "text-green-800" : "text-red-700"}`}>{state.message}</p>}
    </form>
  );
}
