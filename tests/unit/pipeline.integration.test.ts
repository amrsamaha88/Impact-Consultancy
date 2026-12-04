import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/db";
import { runPipeline } from "@/lib/pipeline/run";

/// Exercises the real pipeline (ingest -> dedupe -> analyze -> quality
/// gate -> publish) against Postgres, using the mock AI provider (no
/// ANTHROPIC_API_KEY in this test environment — see tests/README.md).
/// Every row this test creates, it deletes.
describe("pipeline integration", () => {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let sourceIds: string[] = [];

  beforeAll(async () => {
    await prisma.country.upsert({
      where: { code: "EG" },
      create: { code: "EG", name: "Egypt", region: "EGYPT" },
      update: {},
    });

    const primary = await prisma.source.create({
      data: {
        name: `Test Primary Source ${suffix}`,
        sourceType: "PRIMARY",
        kind: "MINISTRY",
        url: "https://example.org/test-primary",
        ingestMethod: "MANUAL",
        credibilityScore: 90,
      },
    });
    const secondary = await prisma.source.create({
      data: {
        name: `Test Secondary Source ${suffix}`,
        sourceType: "SECONDARY",
        kind: "NEWS_AGENCY",
        url: "https://example.org/test-secondary",
        ingestMethod: "MANUAL",
        credibilityScore: 80,
      },
    });
    sourceIds = [primary.id, secondary.id];

    const now = new Date();
    await prisma.newsItem.create({
      data: {
        sourceId: primary.id,
        title: "Egypt central bank holds interest rate steady",
        url: `https://example.org/test-a-${suffix}`,
        excerpt: "The central bank kept its benchmark rate unchanged, citing inflation trends.",
        publishedAt: now,
        rawHash: `h1-${suffix}`,
        status: "RAW",
      },
    });
    await prisma.newsItem.create({
      data: {
        sourceId: secondary.id,
        title: "Egypt's central bank keeps rate unchanged amid inflation watch",
        url: `https://example.org/test-b-${suffix}`,
        excerpt: "Egypt's monetary authority left its key interest rate unchanged this week.",
        publishedAt: now,
        rawHash: `h2-${suffix}`,
        status: "RAW",
      },
    });
  });

  afterAll(async () => {
    const events = await prisma.intelligenceEvent.findMany({
      where: { eventSources: { some: { sourceId: { in: sourceIds } } } },
    });
    for (const e of events) {
      await prisma.eventEntity.deleteMany({ where: { intelligenceEventId: e.id } });
      await prisma.eventSource.deleteMany({ where: { intelligenceEventId: e.id } });
      await prisma.impactScore.deleteMany({ where: { intelligenceEventId: e.id } });
      await prisma.opportunity.deleteMany({ where: { intelligenceEventId: e.id } });
      await prisma.risk.deleteMany({ where: { intelligenceEventId: e.id } });
      await prisma.intelligenceEvent.delete({ where: { id: e.id } });
    }
    await prisma.newsItem.deleteMany({ where: { sourceId: { in: sourceIds } } });
    await prisma.sourceFetchLog.deleteMany({ where: { sourceId: { in: sourceIds } } });
    await prisma.source.deleteMany({ where: { id: { in: sourceIds } } });
    await prisma.$disconnect();
  });

  it("dedupes two related raw items into one event, with source attribution and a score", async () => {
    const summary = await runPipeline({ sourceIds, actorLabel: "vitest" });

    expect(summary.clustersFormed).toBe(1);
    expect(summary.eventsPublished + summary.eventsQueuedForReview).toBe(1);
    expect(summary.analysisFailures).toBe(0);

    const events = await prisma.intelligenceEvent.findMany({
      where: { eventSources: { some: { sourceId: { in: sourceIds } } } },
      include: { eventSources: { include: { source: true } }, impactScore: true },
    });

    expect(events).toHaveLength(1);
    const [published] = events;
    expect(published.eventSources).toHaveLength(2);
    expect(published.eventSources.some((s) => s.isPrimary)).toBe(true);
    expect(published.impactScore).not.toBeNull();
    expect(published.sourceCount).toBe(2);
    expect(published.primarySourceCount).toBe(1);

    // The mock provider always returns confidence 1% (by design — see
    // MockProvider), so the quality gate must route this to review
    // rather than auto-publishing unverified content.
    expect(published.status).toBe("PENDING_REVIEW");
  });
});
