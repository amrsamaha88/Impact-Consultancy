import type { IntelligenceEvent, ImpactScore, Industry } from "@prisma/client";

export interface StoryCardData {
  slug: string;
  headline: string;
  dek: string | null;
  bottomLine: string | null;
  egyptImpactScore: number | null;
  opportunityScore: number | null;
  riskScore: number | null;
  eventDate: Date;
  sourceCount: number;
  primarySourceCount: number;
  primaryIndustryName: string | null;
  isDemo: boolean;
  hasOpportunity: boolean;
  hasRisk: boolean;
}

export type EventForCard = IntelligenceEvent & {
  impactScore: ImpactScore | null;
  primaryIndustry: Industry | null;
  opportunities?: unknown[];
  risks?: unknown[];
};

/// Normalizes a Prisma IntelligenceEvent (with impactScore/industry
/// included) into the flat shape StoryCard renders — one place to keep
/// marketing-page previews and dashboard feeds consistent.
export function toStoryCard(event: EventForCard): StoryCardData {
  return {
    slug: event.slug,
    headline: event.headline,
    dek: event.dek,
    bottomLine: event.bottomLine,
    egyptImpactScore: event.impactScore?.egyptImpactScore ?? null,
    opportunityScore: event.impactScore?.opportunityScore ?? null,
    riskScore: event.impactScore?.riskScore ?? null,
    eventDate: event.eventDate,
    sourceCount: event.sourceCount,
    primarySourceCount: event.primarySourceCount,
    primaryIndustryName: event.primaryIndustry?.name ?? null,
    isDemo: event.isDemo,
    hasOpportunity: (event.opportunities?.length ?? 0) > 0 || Boolean(event.opportunityNote),
    hasRisk: (event.risks?.length ?? 0) > 0 || Boolean(event.riskNote),
  };
}
