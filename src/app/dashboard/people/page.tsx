import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { DemoBadge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { initials } from "@/lib/utils";

export const metadata: Metadata = { title: "People & Power" };

export default async function PeoplePage() {
  const people = await prisma.person.findMany({
    where: { isMonitored: true },
    include: { organization: true, company: true, country: true },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PageHeader
        title="People & Power"
        subtitle="Officials, regulators and executives shaping Egypt's business and policy landscape."
      />
      <div className="mx-auto grid max-w-6xl gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
        {people.map((p) => (
          <Link key={p.id} href={`/dashboard/people/${p.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-text-inverse">
                  {initials(p.name)}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate font-display text-base font-semibold text-text-primary">
                      {p.name}
                    </h3>
                    {p.isDemo ? <DemoBadge /> : null}
                  </div>
                  <p className="text-sm text-text-secondary">{p.position}</p>
                  <p className="text-xs text-text-muted">
                    {p.organization?.name ?? p.company?.name}
                    {p.country ? ` · ${p.country.name}` : ""}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
