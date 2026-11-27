"use client";
import { startTransition } from "react";

/**
 * React 19 resets a <form action={...}> after every submission, which would wipe what the
 * user typed when validation fails. Submitting through onSubmit keeps the typed values.
 */
export function submitWithoutReset(action: (fd: FormData) => void) {
  return (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };
}
