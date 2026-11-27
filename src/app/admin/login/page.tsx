import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth/session";
import { first } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { LoginForm } from "@/components/admin/auth-forms";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  const [s, count] = await Promise.all([getSettings(), first<{ n: number }>("SELECT COUNT(*) AS n FROM admin_users")]);
  const noAdmin = (count?.n ?? 0) === 0;
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F1F3F1] px-4">
      <div className="w-full max-w-sm">
        <p className="text-center font-display text-2xl">{s.identity.site_name}</p>
        <div className="mt-6 rounded-lg border border-line bg-white p-7">
          <h1 className="mb-6 text-xl font-bold">Sign in to the dashboard</h1>
          {noAdmin ? (
            <div className="space-y-4">
              <p className="text-muted">No administrator account exists yet.</p>
              <Link href="/admin/setup" className="btn btn-primary w-full">Create the first admin account</Link>
            </div>
          ) : (
            <LoginForm />
          )}
        </div>
        <p className="mt-6 text-center text-sm text-muted"><Link href="/" className="link-u">Back to the website</Link></p>
      </div>
    </main>
  );
}
