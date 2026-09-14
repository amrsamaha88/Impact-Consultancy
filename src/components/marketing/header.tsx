import Link from "next/link";
import { getOptionalUser } from "@/lib/auth/guards";
import { ButtonLink } from "@/components/ui/button";

const NAV = [
  { href: "/egypt-business-intelligence", label: "Egypt Intelligence" },
  { href: "/egypt-markets", label: "Markets" },
  { href: "/egypt-investment", label: "Investment" },
  { href: "/pricing", label: "Pricing" },
];

export async function MarketingHeader() {
  const user = await getOptionalUser();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-display text-lg font-semibold text-text-inverse">
          Impact <span className="text-gold-400">Intelligence</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-text-inverse-muted transition-colors hover:text-text-inverse"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <ButtonLink href="/dashboard" variant="primary" size="sm">
              Go to dashboard
            </ButtonLink>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden text-sm text-text-inverse-muted hover:text-text-inverse sm:block"
              >
                Sign in
              </Link>
              <ButtonLink href="/register" variant="primary" size="sm">
                Get Your Daily Brief
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
