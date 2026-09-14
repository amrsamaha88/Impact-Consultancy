"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { DASHBOARD_NAV } from "@/lib/constants";
import {
  LayoutDashboard,
  Landmark,
  Globe2,
  LineChart,
  Building2,
  Users,
  Building,
  Factory,
  Lightbulb,
  ShieldAlert,
  Star,
  Sparkles,
  FileText,
  Settings,
} from "lucide-react";
import type { ComponentType } from "react";

const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  "/dashboard": LayoutDashboard,
  "/dashboard/egypt": Landmark,
  "/dashboard/world": Globe2,
  "/dashboard/markets": LineChart,
  "/dashboard/companies": Building2,
  "/dashboard/people": Users,
  "/dashboard/government": Building,
  "/dashboard/industries": Factory,
  "/dashboard/opportunities": Lightbulb,
  "/dashboard/risks": ShieldAlert,
  "/dashboard/watchlist": Star,
  "/dashboard/ask": Sparkles,
  "/dashboard/reports": FileText,
  "/dashboard/settings": Settings,
};

export function DashboardSidebar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-ink-950 text-text-inverse lg:flex">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
        <Link href="/" className="font-display text-lg font-semibold">
          Impact <span className="text-gold-400">Intelligence</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4 scrollbar-thin">
        {DASHBOARD_NAV.map((item) => {
          const Icon = ICONS[item.href] ?? LayoutDashboard;
          const active =
            item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-white/10 font-medium text-text-inverse"
                  : "text-text-inverse-muted hover:bg-white/5 hover:text-text-inverse"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      {isAdmin ? (
        <div className="border-t border-white/10 p-3">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-gold-400 hover:bg-white/5"
          >
            <ShieldAlert className="h-4 w-4" />
            Admin panel
          </Link>
        </div>
      ) : null}
    </aside>
  );
}
