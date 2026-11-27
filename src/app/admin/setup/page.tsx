import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { first } from "@/lib/db";
import { SetupForm } from "@/components/admin/auth-forms";

export const metadata: Metadata = { title: "First-time setup", robots: { index: false, follow: false } };

export default async function SetupPage() {
  const count = await first<{ n: number }>("SELECT COUNT(*) AS n FROM admin_users");
  if ((count?.n ?? 0) > 0) redirect("/admin/login");
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F1F3F1] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-line bg-white p-7">
        <h1 className="text-xl font-bold">Create your admin account</h1>
        <p className="mt-2 mb-6 text-muted">This page works only once. After the first account is created it is switched off automatically.</p>
        <SetupForm />
      </div>
    </main>
  );
}
