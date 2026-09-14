import { prisma } from "@/lib/db";
import type { SessionUser } from "@/lib/auth/session";
import { getPersonalizationProfile } from "./feed";

export interface RetrievedEvent {
  id: string;
  slug: string;
  headline: string;
  bottomLine: string | null;
  whatHappened: string | null;
  egyptImpact: string | null;
  eventDate: Date;
  egyptImpactScore: number | null;
}

const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "what", "when",
  "how", "why", "does", "did", "will", "could", "should", "would",
  "about", "have", "has", "are", "was", "were", "you", "your",
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2 && !STOPWORDS.has(t))
  );
}

/// Ask Impact AI's retrieval step: a lightweight keyword-overlap +
/// recency + personalization re-rank over published events (same
/// tradeoff as dedupe.ts — cheap, no extra AI call, good enough at this
/// data scale; a real embeddings index is a Phase 2/3 upgrade, see
/// ROADMAP.md). Falls back to the highest-impact recent events when the
/// question doesn't keyword-match anything, so broad questions like
/// "what happened in Egypt today?" still return useful context.
export async function retrieveEventsForQuestion(
  question: string,
  user: SessionUser,
  take = 8
): Promise<RetrievedEvent[]> {
  const qTokens = tokenize(question);
  const profile = await getPersonalizationProfile(user.id);

  const candidates = await prisma.intelligenceEvent.findMany({
    where: { status: "PUBLISHED" },
    include: { impactScore: true },
    orderBy: { eventDate: "desc" },
    take: 100,
  });

  const scored = candidates.map((e) => {
    const haystack = tokenize(
      `${e.headline} ${e.dek ?? ""} ${e.whatHappened ?? ""} ${e.egyptImpact ?? ""} ${e.businessImpact ?? ""} ${e.bottomLine ?? ""}`
    );
    let overlap = 0;
    for (const t of haystack) if (qTokens.has(t)) overlap++;

    let score = overlap * 3 + (e.impactScore?.egyptImpactScore ?? 0) * 0.3;
    if (e.primaryIndustryId && profile.industryIds.has(e.primaryIndustryId)) score += 1;
    if (e.datelineCountryId && profile.countryIds.has(e.datelineCountryId)) score += 1;

    return { event: e, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const keywordMatches = scored.filter((x) => x.score > 0).slice(0, take);
  const chosen = keywordMatches.length ? keywordMatches : scored.slice(0, take);

  return chosen.map(({ event: e }) => ({
    id: e.id,
    slug: e.slug,
    headline: e.headline,
    bottomLine: e.bottomLine,
    whatHappened: e.whatHappened,
    egyptImpact: e.egyptImpact,
    eventDate: e.eventDate,
    egyptImpactScore: e.impactScore?.egyptImpactScore ?? null,
  }));
}
