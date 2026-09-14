import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-ink-950">
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <Link href="/" className="mb-8 flex items-center gap-2">
          <span className="font-display text-xl font-semibold text-text-inverse">
            Impact <span className="text-gold-400">Intelligence</span>
          </span>
        </Link>
        <div className="w-full max-w-md rounded-xl border border-white/10 bg-paper-raised p-8 shadow-2xl">
          {children}
        </div>
      </div>
    </div>
  );
}
