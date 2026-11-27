"use client";
import { useRef, useState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";

/** A button that asks for confirmation in an accessible dialog before running a server action. */
export function ConfirmButton({
  action,
  title,
  body,
  confirmLabel = "Delete",
  children,
  className,
}: {
  action: () => Promise<void>;
  title: string;
  body: string;
  confirmLabel?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className ?? "inline-flex items-center gap-2 rounded px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"}>
        {children ?? (<><Trash2 size={16} /> Delete</>)}
      </button>
      <dialog ref={dialog} className="m-auto w-[min(92vw,28rem)] rounded-lg p-0 backdrop:bg-black/40">
        <div className="p-6">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-2 text-muted">{body}</p>
          {err && <p className="mt-3 text-sm text-red-700">{err}</p>}
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className="rounded border border-line px-4 py-2 font-semibold hover:bg-paper">Cancel</button>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  try {
                    await action();
                    dialog.current?.close();
                  } catch (e) {
                    // redirect() throws a special error that must propagate
                    if ((e as { digest?: string })?.digest?.startsWith("NEXT_REDIRECT")) throw e;
                    setErr("Something went wrong. Please try again.");
                  }
                })
              }
              className="inline-flex items-center gap-2 rounded bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800"
            >
              {pending && <Loader2 size={16} className="animate-spin" />} {confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
