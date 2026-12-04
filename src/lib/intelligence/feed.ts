import { prisma } from "@/lib/db";
import type { SessionUser } from "@/lib/auth/session";
import type { Prisma } from "@prisma/client";

const EVENT_INCLUDE = {
  impactScore: true,
  primaryIndustry: true,
} satisfies Prisma.IntelligenceEventInclude;

export type FeedEvent = Prisma.IntelligenceEventGetPayload<{ include: typeof EVENT_INCLUDE }>;

export interface PersonalizationProfile {
  industryIds: Set<string>;
  countryIds: Set<string>;
  persona: string | null;
  topics: string[];
}

export async function getPersonalizationProfile(userId: string): Promise<PersonalizationProfile> {
  const [industryInterests, countryInterests, topicInterests, profile] = await Promise.all([
    prisma.userIndustryInterest.findMany({ where: { userId }, select: { industryId: true } }),
    prisma.userCountryInterest.findMany({ where: { userId }, select: { countryId: true } }),
    prisma.userTopicInterest.findMany({ where: { userId }, select: { topic: true } }),
    prisma.userProfile.findUnique({ where: { userId }, select: { persona: true, industryId: true, countryId: true } }),
  ]);

  const industryIds = new Set(industryInterests.map((i) => i.industryId));
  const countryIds = new Set(countryInterests.map((i) => i.countryId));
  if (profile?.industryId) industryIds.add(profile.industryId);
  if (profile?.countryId) countryIds.add(profile.countryId);

  return {
    industryIds,
    countryIds,
    persona: profile?.persona ?? null,
    topics: topicInterests.map((t) => t.topic.toLowerCase()),
  };
}

/// §22 personalization: rank a candidate window of recent published
/// events by relevance to the user's profile rather than pure recency.
/// This is a lightweight in-memory re-rank over a bounded candidate set
/// (cheap at this data scale) rather than a weighted SQL query — see
/// ROADMAP.md for the materialized-scoring upgrade path.
export function scoreEventForUser(event: FeedEvent, profile: PersonalizationProfile): number {
  let score = event.impactScore?.egyptImpactScore ?? 0;

  if (event.primaryIndustryId && profile.industryIds.has(event.primaryIndustryId)) score += 4;
  if (event.datelineCountryId && profile.countryIds.has(event.datelineCountryId)) score += 3;
  if (profile.persona && event.relevantPersonas.includes(profile.persona as never)) score += 3;

  if (profile.topics.length) {
    const haystack = `${event.headline} ${event.dek ?? ""} ${event.whatHappened ?? ""}`.toLowerCase();
    if (profile.topics.some((t) => haystack.includes(t))) score += 3;
  }

  // Recency decay: newer stories nudge ahead of older ones at equal relevance.
  const ageDays = (Date.now() - event.eventDate.getTime()) / (1000 * 60 * 60 * 24);
  score -= Math.min(ageDays * 0.15, 3);

  return score;
}

export async function getPersonalizedFeed(user: SessionUser, take = 12): Promise<FeedEvent[]> {
  const profile = await getPersonalizationProfile(user.id);
  const candidates = await prisma.intelligenceEvent.findMany({
    where: { status: "PUBLISHED" },
    include: EVENT_INCLUDE,
    orderBy: { eventDate: "desc" },
    take: 60,
  });
  return candidates
    .map((e) => ({ event: e, score: scoreEventForUser(e, profile) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, take)
    .map((x) => x.event);
}

export async function getEgyptFeed(take = 20): Promise<FeedEvent[]> {
  return prisma.intelligenceEvent.findMany({
    where: { status: "PUBLISHED", isEgyptRelated: true },
    include: EVENT_INCLUDE,
    orderBy: { eventDate: "desc" },
    take,
  });
}

export async function getWorldToEgyptFeed(take = 20): Promise<FeedEvent[]> {
  return prisma.intelligenceEvent.findMany({
    where: {
      status: "PUBLISHED",
      datelineCountryId: { not: null },
      datelineCountry: { code: { not: "EG" } },
    },
    include: EVENT_INCLUDE,
    orderBy: { eventDate: "desc" },
    take,
  });
}

export async function getMarketFeed(take = 20): Promise<FeedEvent[]> {
  return prisma.intelligenceEvent.findMany({
    where: { status: "PUBLISHED", isMarketRelated: true },
    include: EVENT_INCLUDE,
    orderBy: { eventDate: "desc" },
    take,
  });
}

export async function getGovernmentFeed(take = 20): Promise<FeedEvent[]> {
  return prisma.intelligenceEvent.findMany({
    where: { status: "PUBLISHED", isGovernmentRelated: true },
    include: EVENT_INCLUDE,
    orderBy: { eventDate: "desc" },
    take,
  });
}

export async function getOpportunities(take = 20) {
  return prisma.opportunity.findMany({
    where: { status: "PUBLISHED" },
    include: {
      intelligenceEvent: { select: { slug: true, headline: true, eventDate: true } },
      industry: true,
      countries: { include: { country: true } },
      companies: { include: { company: true } },
    },
    orderBy: { createdAt: "desc" },
    take,
  });
}

export async function getRisks(take = 20) {
  return prisma.risk.findMany({
    where: { status: "PUBLISHED" },
    include: {
      intelligenceEvent: { select: { slug: true, headline: true, eventDate: true } },
      industries: { include: { industry: true } },
      companies: { include: { company: true } },
    },
    orderBy: { createdAt: "desc" },
    take,
  });
}
