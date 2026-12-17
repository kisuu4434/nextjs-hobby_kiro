import type { Metadata } from "next";
import AdminNav from "@/components/AdminNav";
import { ToastProvider } from "@/components/Toast";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <ToastProvider>
      <div className="px-4 py-6 sm:px-6">
        <AdminNav email={admin.email} />
        <main className="mx-auto max-w-[1100px]">{children}</main>
      </div>
    </ToastProvider>
  );
}
