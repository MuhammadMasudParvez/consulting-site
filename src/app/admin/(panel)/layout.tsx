import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { first } from "@/lib/db";
import { Sidebar } from "@/components/admin/sidebar";
import { logout } from "../actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const [s, c] = await Promise.all([
    getSettings(),
    first<{ b: number; m: number }>("SELECT (SELECT COUNT(*) FROM booking_requests WHERE status = 'pending') AS b, (SELECT COUNT(*) FROM contact_submissions WHERE is_read = 0) AS m"),
  ]);
  return (
    <div className="min-h-screen bg-[#F1F3F1] text-[15px]">
      <Sidebar siteName={s.identity.site_name} userName={user.name} counts={{ bookings: c?.b ?? 0, contacts: c?.m ?? 0 }} logoutAction={logout} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">{children}</main>
      </div>
    </div>
  );
}
