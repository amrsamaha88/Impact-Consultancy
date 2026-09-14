import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCompactNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Overview" };

function StatCard({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <Card>
      <CardContent>
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{label}</p>
        <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-text-primary">
          {value}
        </p>
        {hint ? <p className="mt-1 text-xs text-text-muted">{hint}</p> : null}
      </CardContent>
    </Card>
  );
}

export default async function AdminOverviewPage() {
  const oneDayAgo = new Date();
  oneDayAgo.setDate(oneDayAgo.getDate() - 1);

  const [
    totalUsers,
    activeUsers,
    paidUsers,
    dau,
    storiesProcessed,
    publishedStories,
    pendingReview,
    activeSources,
    aiJobs,
    failedAiJobs,
    emailsSent,
    topIndustries,
    topCountries,
    topTopics,
    topCompanies,
    highestImpactStories,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.subscription.count({ where: { status: "ACTIVE", plan: { code: { not: "FREE" } } } }),
    prisma.user.count({ where: { lastLoginAt: { gte: oneDayAgo } } }),
    prisma.intelligenceEvent.count(),
    prisma.intelligenceEvent.count({ where: { status: "PUBLISHED" } }),
    prisma.intelligenceEvent.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.source.count({ where: { isActive: true } }),
    prisma.aIRun.count(),
    prisma.aIRun.count({ where: { status: "FAILED" } }),
    prisma.emailLog.count({ where: { status: "SENT" } }),
    prisma.userIndustryInterest.groupBy({
      by: ["industryId"],
      _count: { industryId: true },
      orderBy: { _count: { industryId: "desc" } },
      take: 5,
    }),
    prisma.userCountryInterest.groupBy({
      by: ["countryId"],
      _count: { countryId: true },
      orderBy: { _count: { countryId: "desc" } },
      take: 5,
    }),
    prisma.userTopicInterest.groupBy({
      by: ["topic"],
      _count: { topic: true },
      orderBy: { _count: { topic: "desc" } },
      take: 5,
    }),
    prisma.eventEntity.groupBy({
      by: ["companyId"],
      where: { kind: "COMPANY" },
      _count: { companyId: true },
      orderBy: { _count: { companyId: "desc" } },
      take: 5,
    }),
    prisma.intelligenceEvent.findMany({
      where: { status: "PUBLISHED" },
      include: { impactScore: true },
      orderBy: { impactScore: { egyptImpactScore: "desc" } },
      take: 5,
    }),
  ]);

  const [industryNames, countryNames, companyNames] = await Promise.all([
    prisma.industry.findMany({
      where: { id: { in: topIndustries.map((i) => i.industryId) } },
    }),
    prisma.country.findMany({ where: { id: { in: topCountries.map((c) => c.countryId) } } }),
    prisma.company.findMany({ where: { id: { in: topCompanies.map((c) => c.companyId!).filter(Boolean) } } }),
  ]);

  const costAgg = await prisma.aIRun.aggregate({ _sum: { costUsd: true } });

  return (
    <div>
      <PageHeader title="Overview" subtitle="Platform health at a glance." />
      <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard label="Total users" value={totalUsers} />
          <StatCard label="Active users" value={activeUsers} />
          <StatCard label="Paid users" value={paidUsers} />
          <StatCard label="Daily active users" value={dau} hint="Logged in last 24h" />
          <StatCard label="Stories processed" value={storiesProcessed} />
          <StatCard label="Published stories" value={publishedStories} />
          <StatCard label="Pending review" value={pendingReview} />
          <StatCard label="Active sources" value={activeSources} />
          <StatCard label="AI jobs run" value={aiJobs} />
          <StatCard label="Failed AI jobs" value={failedAiJobs} />
          <StatCard label="Emails sent" value={emailsSent} />
          <StatCard
            label="Est. AI spend"
            value={`$${Number(costAgg._sum.costUsd ?? 0).toFixed(2)}`}
            hint="Anthropic list pricing"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Highest-impact published stories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {highestImpactStories.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate text-text-primary">{s.headline}</span>
                  <span className="shrink-0 font-medium text-gold-600">
                    {s.impactScore?.egyptImpactScore}/10
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top interests across users</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="mb-1 font-medium text-text-primary">Industries</p>
                {topIndustries.map((i) => (
                  <p key={i.industryId} className="text-text-secondary">
                    {industryNames.find((n) => n.id === i.industryId)?.name ?? i.industryId} —{" "}
                    {i._count.industryId}
                  </p>
                ))}
                {topIndustries.length === 0 && <p className="text-text-muted">No data yet.</p>}
              </div>
              <div>
                <p className="mb-1 font-medium text-text-primary">Countries</p>
                {topCountries.map((c) => (
                  <p key={c.countryId} className="text-text-secondary">
                    {countryNames.find((n) => n.id === c.countryId)?.name ?? c.countryId} —{" "}
                    {c._count.countryId}
                  </p>
                ))}
                {topCountries.length === 0 && <p className="text-text-muted">No data yet.</p>}
              </div>
              <div>
                <p className="mb-1 font-medium text-text-primary">Topics</p>
                {topTopics.map((t) => (
                  <p key={t.topic} className="text-text-secondary">
                    {t.topic} — {t._count.topic}
                  </p>
                ))}
                {topTopics.length === 0 && <p className="text-text-muted">No data yet.</p>}
              </div>
              <div>
                <p className="mb-1 font-medium text-text-primary">Companies mentioned</p>
                {topCompanies.map((c) => (
                  <p key={c.companyId} className="text-text-secondary">
                    {companyNames.find((n) => n.id === c.companyId)?.name ?? c.companyId} —{" "}
                    {formatCompactNumber(c._count.companyId)}
                  </p>
                ))}
                {topCompanies.length === 0 && <p className="text-text-muted">No data yet.</p>}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
