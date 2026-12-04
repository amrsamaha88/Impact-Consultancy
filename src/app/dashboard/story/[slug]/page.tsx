import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { prisma } from "@/lib/db";
import { ImpactScoreBadge, Badge, DemoBadge, SourceTypeBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatDateTime } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await prisma.intelligenceEvent.findUnique({
    where: { slug },
    select: { headline: true, dek: true },
  });
  return { title: event?.headline ?? "Story", description: event?.dek ?? undefined };
}

const ANALYSIS_BLOCKS: Array<{ key: string; label: string }> = [
  { key: "whatHappened", label: "What happened" },
  { key: "whyItMatters", label: "Why it matters" },
  { key: "egyptImpact", label: "Egypt impact" },
  { key: "businessImpact", label: "Business impact" },
  { key: "whoShouldCare", label: "Who should care" },
  { key: "opportunityNote", label: "Opportunity" },
  { key: "riskNote", label: "Risk" },
  { key: "whatHappensNext", label: "What happens next (AI assessment — not a confirmed event)" },
];

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await prisma.intelligenceEvent.findUnique({
    where: { slug },
    include: {
      impactScore: true,
      primaryIndustry: true,
      datelineCountry: true,
      eventSources: { include: { source: true }, orderBy: { isPrimary: "desc" } },
      eventEntities: {
        include: { company: true, person: true, organization: true, industry: true, country: true },
      },
      opportunities: true,
      risks: true,
    },
  });
  if (!event || event.status !== "PUBLISHED") notFound();

  const scores = event.impactScore;

  return (
    <div className="border-t border-border">
      <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
            <span>{formatDate(event.eventDate)}</span>
            {event.primaryIndustry ? (
              <>
                <span aria-hidden>·</span>
                <span>{event.primaryIndustry.name}</span>
              </>
            ) : null}
            {event.datelineCountry ? (
              <>
                <span aria-hidden>·</span>
                <span>{event.datelineCountry.name}</span>
              </>
            ) : null}
            {event.isDemo ? <DemoBadge /> : null}
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold text-text-primary sm:text-3xl">
            {event.headline}
          </h1>
          {event.dek ? <p className="mt-2 text-lg text-text-secondary">{event.dek}</p> : null}
        </div>

        {event.bottomLine ? (
          <div className="rounded-lg border-l-4 border-gold-500 bg-gold-100/40 p-4">
            <p className="text-sm font-medium text-text-primary">{event.bottomLine}</p>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            {ANALYSIS_BLOCKS.map(({ key, label }) => {
              const value = (event as unknown as Record<string, string | null>)[key];
              if (!value) return null;
              return (
                <div key={key}>
                  <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
                    {label}
                  </h2>
                  <p className="mt-1.5 text-text-primary">{value}</p>
                </div>
              );
            })}

            {event.eventEntities.length > 0 ? (
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-text-secondary">
                  Related entities
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {event.eventEntities.map((ee) => {
                    const label =
                      ee.company?.name ?? ee.person?.name ?? ee.organization?.name ?? ee.industry?.name ?? ee.country?.name;
                    const href = ee.company
                      ? `/dashboard/companies/${ee.company.slug}`
                      : ee.person
                        ? `/dashboard/people/${ee.person.slug}`
                        : ee.industry
                          ? `/dashboard/industries/${ee.industry.slug}`
                          : null;
                    if (!label) return null;
                    return href ? (
                      <Link key={ee.id} href={href}>
                        <Badge tone="info">{label}</Badge>
                      </Link>
                    ) : (
                      <Badge key={ee.id} tone="neutral">
                        {label}
                      </Badge>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-4">
            {scores ? (
              <Card>
                <CardHeader>
                  <CardTitle>Impact scores</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center pb-3">
                    <ImpactScoreBadge score={scores.egyptImpactScore} size="lg" />
                  </div>
                  <dl className="space-y-1.5 text-sm">
                    {[
                      ["Economic", scores.economicImpact],
                      ["Political", scores.politicalImpact],
                      ["Investment", scores.investmentImpact],
                      ["Business", scores.businessImpact],
                      ["Market", scores.marketImpact],
                      ["Short-term relevance", scores.shortTermRelevance],
                      ["Long-term relevance", scores.longTermRelevance],
                      ["Opportunity", scores.opportunityScore],
                      ["Risk", scores.riskScore],
                    ].map(([label, value]) => (
                      <div key={label as string} className="flex items-center justify-between">
                        <dt className="text-text-secondary">{label}</dt>
                        <dd className="font-medium tabular-nums text-text-primary">{value}/10</dd>
                      </div>
                    ))}
                    <div className="flex items-center justify-between border-t border-border pt-1.5">
                      <dt className="text-text-secondary">Confidence</dt>
                      <dd className="font-medium tabular-nums text-text-primary">
                        {scores.confidence}%
                      </dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <CardHeader>
                <CardTitle>
                  Sources ({event.sourceCount}
                  {event.primarySourceCount > 0 ? `, ${event.primarySourceCount} primary` : ""})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {event.eventSources.map((es) => (
                  <a
                    key={es.id}
                    href={es.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="block rounded-md border border-border p-3 text-sm hover:border-border-strong"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-text-primary">{es.source.name}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-text-muted" />
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <SourceTypeBadge type={es.source.sourceType} />
                      {es.publishedAt ? (
                        <span className="text-xs text-text-muted">
                          {formatDateTime(es.publishedAt)}
                        </span>
                      ) : null}
                    </div>
                  </a>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
