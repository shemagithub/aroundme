import type { Metadata } from "next";
import { AdminThemeProvider } from "@/components/admin/AdminThemeProvider";

export const metadata: Metadata = {
  title: "Admin · Peniel-Que Travels",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-root min-h-dvh bg-[var(--admin-bg)] font-[family-name:var(--font-body)] text-[var(--admin-ink)] antialiased">
      <AdminThemeProvider>{children}</AdminThemeProvider>
    </div>
  );
}
