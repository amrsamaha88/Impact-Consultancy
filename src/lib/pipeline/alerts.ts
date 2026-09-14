import { prisma } from "@/lib/db";
import type { AlertPriority } from "@prisma/client";
import type { NewsItemWithSource } from "./analyze";
import type { AnalyzeEventResult } from "@/lib/ai/schemas";

const PRIORITY_ORDER: AlertPriority[] = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

function priorityFromScore(score: number): AlertPriority {
  if (score >= 8) return "CRITICAL";
  if (score >= 6) return "HIGH";
  if (score >= 4) return "MEDIUM";
  return "LOW";
}

function meetsMinPriority(priority: AlertPriority, min: AlertPriority): boolean {
  return PRIORITY_ORDER.indexOf(priority) >= PRIORITY_ORDER.indexOf(min);
}

/// §21 alerts: after a story publishes, check every active alert rule
/// and create AlertDelivery rows for matches. Keyword rules match
/// headline/whatHappened text; entity rules match via the event's
/// resolved company/person/industry/country links.
export async function evaluateAlertsForEvent(params: {
  intelligenceEventId: string;
  cluster: NewsItemWithSource[];
  analysis: AnalyzeEventResult;
}): Promise<number> {
  const { intelligenceEventId, analysis } = params;
  const priority = priorityFromScore(analysis.scores.egyptImpactScore);

  const event = await prisma.intelligenceEvent.findUnique({
    where: { id: intelligenceEventId },
    include: { eventEntities: true },
  });
  if (!event) return 0;

  const rules = await prisma.alertRule.findMany({ where: { isActive: true } });
  if (rules.length === 0) return 0;

  const haystack = `${event.headline} ${event.dek ?? ""} ${event.whatHappened ?? ""}`.toLowerCase();
  const companyIds = new Set(event.eventEntities.filter((e) => e.companyId).map((e) => e.companyId!));
  const personIds = new Set(event.eventEntities.filter((e) => e.personId).map((e) => e.personId!));
  const industryIds = new Set(
    [event.primaryIndustryId, ...event.eventEntities.map((e) => e.industryId)].filter(
      (x): x is string => Boolean(x)
    )
  );
  const countryIds = new Set(
    [event.datelineCountryId, ...event.eventEntities.map((e) => e.countryId)].filter(
      (x): x is string => Boolean(x)
    )
  );

  let deliveries = 0;
  for (const rule of rules) {
    if (!meetsMinPriority(priority, rule.minPriority)) continue;

    let matched = false;
    switch (rule.kind) {
      case "KEYWORD":
        matched = Boolean(rule.keyword && haystack.includes(rule.keyword.toLowerCase()));
        break;
      case "COMPANY":
        matched = Boolean(rule.companyId && companyIds.has(rule.companyId));
        break;
      case "PERSON":
        matched = Boolean(rule.personId && personIds.has(rule.personId));
        break;
      case "INDUSTRY":
        matched = Boolean(rule.industryId && industryIds.has(rule.industryId));
        break;
      case "COUNTRY":
        matched = Boolean(rule.countryId && countryIds.has(rule.countryId));
        break;
      case "COUNTRY_PAIR":
        matched = Boolean(
          rule.countryId &&
            rule.secondaryCountryId &&
            countryIds.has(rule.countryId) &&
            countryIds.has(rule.secondaryCountryId)
        );
        break;
      case "MARKET_THRESHOLD":
        // Evaluated separately against MarketData updates, not events.
        matched = false;
        break;
    }
    if (!matched) continue;

    await prisma.alertDelivery.create({
      data: {
        alertRuleId: rule.id,
        intelligenceEventId,
        priority,
        channel: "DASHBOARD",
        message: `${event.headline} — matched alert "${rule.label}"`,
      },
    });
    if (rule.emailEnabled) {
      await prisma.alertDelivery.create({
        data: {
          alertRuleId: rule.id,
          intelligenceEventId,
          priority,
          channel: "EMAIL",
          message: `${event.headline} — matched alert "${rule.label}"`,
        },
      });
    }
    deliveries++;
  }

  return deliveries;
}
