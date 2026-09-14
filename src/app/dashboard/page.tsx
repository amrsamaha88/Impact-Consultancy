import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { getPersonalizedFeed } from "@/lib/intelligence/feed";
import { toStoryCard } from "@/lib/intelligence/story-card";
import { StoryCard } from "@/components/intelligence/story-card";
import { MarketTile } from "@/components/markets/market-tile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

function greeting(): string {
  const hour = new Date().getUTCHours();
  if (hour < 9) return "Good morning";
  if (hour < 15) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardHomePage() {
  const user = await requireUser("/dashboard");
  const name = user.profile?.name?.split(" ")[0] ?? "there";

  const [feed, markets, opportunities, risks] = await Promise.all([
    getPersonalizedFeed(user, 6),
    prisma.marketData.findMany({ orderBy: { symbol: "asc" }, take: 6 }),
    prisma.opportunity.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 2,
    }),
    prisma.risk.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      take: 2,
    }),
  ]);

  const governmentCount = await prisma.intelligenceEvent.count({
    where: { status: "PUBLISHED", isGovernmentRelated: true },
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text-primary sm:text-3xl">
          {greeting()}, {name}
        </h1>
        <p className="mt-1 text-text-secondary">
          Your Egypt Business Intelligence Brief for {formatDate(new Date())}.
        </p>
      </div>

      {/* Ask Impact AI teaser */}
      <Card className="border-gold-500/40 bg-gradient-to-br from-ink-950 to-navy-900 text-text-inverse">
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-gold-400" />
            <div>
              <p className="font-display text-lg font-semibold">Ask Impact AI</p>
              <p className="text-sm text-text-inverse-muted">
                &quot;What should I watch this week?&quot; — get an answer grounded in today&apos;s
                intelligence.
              </p>
            </div>
          </div>
          <ButtonLink href="/dashboard/ask">Ask a question</ButtonLink>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-text-primary">
                Top developments for you
              </h2>
              <Link href="/dashboard/egypt" className="text-sm font-medium text-gold-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {feed.length ? (
                feed.map((e) => (
                  <StoryCard key={e.id} story={toStoryCard(e)} href={`/dashboard/story/${e.slug}`} />
                ))
              ) : (
                <p className="text-sm text-text-muted">
                  No intelligence yet — run the pipeline or seed demo data.
                </p>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Markets</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 p-4">
              {markets.map((m) => (
                <MarketTile key={m.id} m={m} />
              ))}
            </CardContent>
            <div className="border-t border-border p-3 text-center">
              <Link href="/dashboard/markets" className="text-sm font-medium text-gold-600 hover:underline">
                Full markets page →
              </Link>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Government &amp; politics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-text-secondary">
                {governmentCount} government-related {governmentCount === 1 ? "story" : "stories"}{" "}
                published.
              </p>
              <Link
                href="/dashboard/government"
                className="mt-2 inline-block text-sm font-medium text-gold-600 hover:underline"
              >
                Open Government feed →
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Opportunities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {opportunities.length ? (
                opportunities.map((o) => (
                  <div key={o.id} className="text-sm">
                    <p className="font-medium text-text-primary">{o.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-text-secondary">{o.whyNow}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-text-muted">No opportunities yet.</p>
              )}
              <Link
                href="/dashboard/opportunities"
                className="inline-block text-sm font-medium text-gold-600 hover:underline"
              >
                View all opportunities →
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Risks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {risks.length ? (
                risks.map((r) => (
                  <div key={r.id} className="text-sm">
                    <p className="font-medium text-text-primary">{r.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-text-secondary">{r.whyItMatters}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-text-muted">No risks flagged.</p>
              )}
              <Link
                href="/dashboard/risks"
                className="inline-block text-sm font-medium text-gold-600 hover:underline"
              >
                View all risks →
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
