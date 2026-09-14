import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth/guards";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardTopbar } from "@/components/dashboard/topbar";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser("/dashboard");
  const isAdmin = user.role === "ADMIN";

  return (
    <div className="flex min-h-screen bg-paper">
      <DashboardSidebar isAdmin={isAdmin} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar name={user.profile?.name ?? user.email} isAdmin={isAdmin} />
        <main className="flex-1 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
