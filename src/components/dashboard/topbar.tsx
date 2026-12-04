import Link from "next/link";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { MobileNav } from "./mobile-nav";
import { initials } from "@/lib/utils";

export function DashboardTopbar({
  name,
  isAdmin,
}: {
  name: string;
  isAdmin: boolean;
}) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-paper-raised px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <MobileNav isAdmin={isAdmin} />
      </div>
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-2 rounded-full border border-border px-2 py-1 pr-3 text-sm text-text-secondary hover:border-border-strong"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-900 text-[10px] font-semibold text-text-inverse">
            {initials(name) || "?"}
          </span>
          <span className="hidden sm:inline">{name}</span>
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-text-secondary hover:bg-black/5"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </form>
      </div>
    </header>
  );
}
