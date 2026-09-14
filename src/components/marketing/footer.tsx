import Link from "next/link";

const COLUMNS = [
  {
    title: "Intelligence",
    links: [
      { href: "/egypt-business-intelligence", label: "Egypt Business Intelligence" },
      { href: "/egypt-economy", label: "Egypt Economy" },
      { href: "/egypt-markets", label: "Egypt Markets" },
      { href: "/egypt-companies", label: "Egypt Companies" },
    ],
  },
  {
    title: "Sectors",
    links: [
      { href: "/egypt-investment", label: "Investment" },
      { href: "/egypt-energy", label: "Energy" },
      { href: "/egypt-healthcare", label: "Healthcare" },
      { href: "/egypt-real-estate", label: "Real Estate" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/pricing", label: "Pricing" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-white/10 bg-ink-950 text-text-inverse-muted">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="font-display text-lg font-semibold text-text-inverse">
              Impact <span className="text-gold-400">Intelligence</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm">
              AI-powered business, economic and political intelligence focused on Egypt.
            </p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-text-inverse">{col.title}</h4>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm hover:text-text-inverse">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Impact Intelligence, a product of Impact Business Consulting.</p>
          <p>93 Messadk St, Dokki, Giza, Egypt</p>
        </div>
      </div>
    </footer>
  );
}
