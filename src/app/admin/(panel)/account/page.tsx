import { requireAdmin } from "@/lib/auth/session";
import { PageHeader } from "@/components/admin/ui";
import { AccountForm } from "@/components/admin/account-form";
import { signOutEverywhere } from "../../actions";

export default async function AccountPage() {
  const user = await requireAdmin();
  return (
    <>
      <PageHeader title="My account" description="Your sign-in details." />
      <AccountForm name={user.name} email={user.email} />
      <form action={signOutEverywhere} className="mt-6 rounded-lg border border-line bg-white p-6">
        <h2 className="font-semibold">Sign out on all devices</h2>
        <p className="mt-1 text-sm text-muted">Use this if you signed in on a shared or lost computer.</p>
        <button className="mt-4 rounded border border-ink/20 px-4 py-2.5 text-sm font-semibold hover:border-primary">Sign out everywhere</button>
      </form>
    </>
  );
}
