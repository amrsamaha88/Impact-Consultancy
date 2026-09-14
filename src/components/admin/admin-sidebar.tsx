"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Rss,
  FileCheck2,
  Building2,
  Users,
  UserCog,
  Activity,
  ArrowLeft,
} from "lucide-react";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/stories", label: "Story review", icon: FileCheck2 },
  { href: "/admin/sources", label: "Sources", icon: Rss },
  { href: "/admin/companies", label: "Companies", icon: Building2 },
  { href: "/admin/people", label: "People", icon: Users },
  { href: "/admin/users", label: "Users", icon: UserCog },
  { href: "/admin/pipeline", label: "Pipeline & AI jobs", icon: Activity },
];

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 bg-ink-950 text-text-inverse lg:flex">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-5">
        <span className="font-display text-lg font-semibold">
          Impact <span className="text-gold-400">Admin</span>
        </span>
      </div>
      <nav className="flex-1 space-y-0.5 px-3 py-4">
        {NAV.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          const Icon = item.icon;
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
      <div className="border-t border-white/10 p-3">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-text-inverse-muted hover:bg-white/5"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
      </div>
    </aside>
  );
}
