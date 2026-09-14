import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { MarketTile } from "@/components/markets/market-tile";
import { StoryCard } from "@/components/intelligence/story-card";
import { toStoryCard } from "@/lib/intelligence/story-card";
import { getMarketFeed } from "@/lib/intelligence/feed";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Markets" };

const CATEGORY_LABEL: Record<string, string> = {
  INDEX: "Indices",
  FX: "Currencies",
  COMMODITY: "Commodities",
  RATE: "Rates",
  BOND: "Bonds",
};

export default async function MarketsPage() {
  const [marketData, events] = await Promise.all([
    prisma.marketData.findMany({ orderBy: { symbol: "asc" } }),
    getMarketFeed(15),
  ]);

  const byCategory = marketData.reduce<Record<string, typeof marketData>>((acc, m) => {
    (acc[m.category] ??= []).push(m);
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="Markets"
        subtitle="EGX, FX, commodities and rates. Every figure is labeled LIVE, DELAYED or DEMO — never fabricated."
      />
      <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6">
        {Object.entries(byCategory).map(([category, items]) => (
          <section key={category}>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
              {CATEGORY_LABEL[category] ?? category}
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((m) => (
                <MarketTile key={m.id} m={m} />
              ))}
            </div>
          </section>
        ))}

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Market-moving stories
          </h2>
          <div className="space-y-3">
            {events.length ? (
              events.map((e) => (
                <StoryCard key={e.id} story={toStoryCard(e)} href={`/dashboard/story/${e.slug}`} />
              ))
            ) : (
              <p className="text-sm text-text-muted">No market-related stories published yet.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
