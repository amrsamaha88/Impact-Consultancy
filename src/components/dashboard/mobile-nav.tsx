"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { DASHBOARD_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function MobileNav({ isAdmin }: { isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="lg:hidden">
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="flex h-9 w-9 items-center justify-center rounded-md text-text-secondary hover:bg-black/5"
      >
        <Menu className="h-5 w-5" />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 bg-ink-950 text-text-inverse">
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
            <span className="font-display text-lg font-semibold">
              Impact <span className="text-gold-400">Intelligence</span>
            </span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="space-y-1 overflow-y-auto p-4">
            {DASHBOARD_NAV.map((item) => {
              const active =
                item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-md px-3 py-2.5 text-sm",
                    active ? "bg-white/10 font-medium" : "text-text-inverse-muted hover:bg-white/5"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            {isAdmin ? (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm text-gold-400 hover:bg-white/5"
              >
                Admin panel
              </Link>
            ) : null}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
