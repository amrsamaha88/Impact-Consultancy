import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { PageHeader } from "@/components/dashboard/page-header";
import { WatchlistToggleButton } from "@/components/dashboard/watchlist-toggle-button";
import { StoryCard } from "@/components/intelligence/story-card";
import { toStoryCard } from "@/lib/intelligence/story-card";
import { Badge, DemoBadge, RiskLevelBadge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const company = await prisma.company.findUnique({ where: { slug }, select: { name: true } });
  return { title: company?.name ?? "Company" };
}

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, company] = await Promise.all([
    requireUser(),
    prisma.company.findUnique({
      where: { slug },
      include: { industry: true, country: true },
    }),
  ]);
  if (!company) notFound();

  const [watching, events, people] = await Promise.all([
    prisma.watchlistItem.findFirst({
      where: { userId: user.id, kind: "COMPANY", companyId: company.id },
    }),
    prisma.intelligenceEvent.findMany({
      where: { status: "PUBLISHED", eventEntities: { some: { kind: "COMPANY", companyId: company.id } } },
      include: { impactScore: true, primaryIndustry: true },
      orderBy: { eventDate: "desc" },
      take: 20,
    }),
    prisma.person.findMany({ where: { companyId: company.id } }),
  ]);

  const exposure = (company.egyptExposure as Record<string, string[]> | null) ?? null;

  return (
    <div>
      <PageHeader
        title={company.name}
        subtitle={[company.ticker, company.market].filter(Boolean).join(" · ") || undefined}
        actions={
          <WatchlistToggleButton
            kind="COMPANY"
            entityId={company.id}
            path={`/dashboard/companies/${slug}`}
            initialWatching={Boolean(watching)}
          />
        }
      />
      <div className="mx-auto grid max-w-6xl gap-6 p-4 sm:p-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <div className="flex flex-wrap gap-1.5">
            {company.industry ? <Badge tone="info">{company.industry.name}</Badge> : null}
            {company.country ? <Badge tone="neutral">{company.country.name}</Badge> : null}
            {company.riskLevel ? <RiskLevelBadge level={company.riskLevel} /> : null}
            {company.isDemo ? <DemoBadge /> : null}
          </div>

          <h2 className="mt-4 text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Related intelligence
          </h2>
          {events.length ? (
            events.map((e) => (
              <StoryCard key={e.id} story={toStoryCard(e)} href={`/dashboard/story/${e.slug}`} />
            ))
          ) : (
            <p className="text-sm text-text-muted">No linked stories yet.</p>
          )}
        </div>

        <div className="space-y-4">
          {exposure ? (
            <Card>
              <CardContent>
                <h3 className="text-sm font-semibold text-text-primary">Egypt exposure</h3>
                <dl className="mt-3 space-y-3 text-sm">
                  {Object.entries(exposure).map(([key, values]) =>
                    values?.length ? (
                      <div key={key}>
                        <dt className="font-medium capitalize text-text-primary">{key}</dt>
                        <dd className="text-text-secondary">{values.join(", ")}</dd>
                      </div>
                    ) : null
                  )}
                </dl>
              </CardContent>
            </Card>
          ) : null}

          {people.length ? (
            <Card>
              <CardContent>
                <h3 className="text-sm font-semibold text-text-primary">Key people</h3>
                <ul className="mt-3 space-y-2">
                  {people.map((p) => (
                    <li key={p.id} className="text-sm">
                      <span className="font-medium text-text-primary">{p.name}</span>
                      {p.position ? (
                        <span className="text-text-secondary"> — {p.position}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
