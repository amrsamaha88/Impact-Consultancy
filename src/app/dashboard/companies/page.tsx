import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Companies" };

export default async function CompaniesPage() {
  const companies = await prisma.company.findMany({
    where: { isMonitored: true },
    include: { industry: true, country: true, _count: { select: { eventEntities: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PageHeader
        title="Companies"
        subtitle="Egyptian and multinational companies with material Egypt exposure."
      />
      <div className="mx-auto grid max-w-6xl gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
        {companies.map((c) => (
          <Link key={c.id} href={`/dashboard/companies/${c.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-text-primary">
                    {c.name}
                  </h3>
                  {c.isDemo ? <DemoBadge /> : null}
                </div>
                <p className="mt-1 text-xs text-text-muted">
                  {[c.ticker, c.market].filter(Boolean).join(" · ")}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.industry ? <Badge tone="info">{c.industry.name}</Badge> : null}
                  {c.country ? <Badge tone="neutral">{c.country.name}</Badge> : null}
                </div>
                <p className="mt-3 text-xs text-text-muted">
                  {c._count.eventEntities} linked stor{c._count.eventEntities === 1 ? "y" : "ies"}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
