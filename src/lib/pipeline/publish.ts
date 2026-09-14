import type { Prisma, Persona } from "@prisma/client";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { PERSONAS } from "@/lib/constants";
import type { NewsItemWithSource } from "./analyze";
import type { AnalyzeEventResult } from "@/lib/ai/schemas";
import type { QualityGateOutcome } from "./qualityGate";

const VALID_PERSONAS = new Set(PERSONAS.map((p) => p.value));

async function resolveCountryId(tx: Prisma.TransactionClient, code?: string | null) {
  if (!code) return null;
  const country = await tx.country.findUnique({ where: { code: code.toUpperCase() } });
  return country?.id ?? null;
}

async function resolveIndustryId(tx: Prisma.TransactionClient, slug?: string | null) {
  if (!slug) return null;
  const industry = await tx.industry.findUnique({ where: { slug } });
  return industry?.id ?? null;
}

/// We only ever link to entities that already exist in the curated
/// Company/Person/Organization tables — the pipeline never invents a
/// new company or person record from an AI-extracted name string. An
/// unmatched name is simply not linked (still visible in the event's
/// AI-written text); admins add it to the database deliberately (§8/§9)
/// if it should become a tracked entity.
async function findCompanyIds(tx: Prisma.TransactionClient, names: string[]): Promise<string[]> {
  const ids: string[] = [];
  for (const name of names.slice(0, 10)) {
    const rows = await tx.company.findMany({
      where: { name: { contains: name, mode: "insensitive" } },
      select: { id: true },
      take: 2,
    });
    for (const r of rows) if (!ids.includes(r.id)) ids.push(r.id);
  }
  return ids;
}

async function findPersonIds(tx: Prisma.TransactionClient, names: string[]): Promise<string[]> {
  const ids: string[] = [];
  for (const name of names.slice(0, 10)) {
    const rows = await tx.person.findMany({
      where: { name: { contains: name, mode: "insensitive" } },
      select: { id: true },
      take: 2,
    });
    for (const r of rows) if (!ids.includes(r.id)) ids.push(r.id);
  }
  return ids;
}

async function findOrganizationIds(tx: Prisma.TransactionClient, names: string[]): Promise<string[]> {
  const ids: string[] = [];
  for (const name of names.slice(0, 10)) {
    const rows = await tx.organization.findMany({
      where: { name: { contains: name, mode: "insensitive" } },
      select: { id: true },
      take: 2,
    });
    for (const r of rows) if (!ids.includes(r.id)) ids.push(r.id);
  }
  return ids;
}

export interface PublishParams {
  cluster: NewsItemWithSource[];
  analysis: AnalyzeEventResult;
  gate: QualityGateOutcome;
  isDemo?: boolean;
}

/// Writes the fully-analyzed, gated event and everything that hangs off
/// it (sources, entities, score, opportunity/risk) in one transaction.
export async function publishEvent(params: PublishParams): Promise<{ intelligenceEventId: string }> {
  const { cluster, analysis, gate, isDemo = false } = params;
  if (cluster.length === 0) throw new Error("publishEvent called with an empty cluster");

  const eventDate = cluster.reduce<Date>((earliest, item) => {
    const d = item.publishedAt ?? item.fetchedAt;
    return d < earliest ? d : earliest;
  }, cluster[0].publishedAt ?? cluster[0].fetchedAt);

  const baseSlug = (slugify(analysis.headline).slice(0, 80) || "event") + "-" + eventDate.getTime().toString(36);

  const relevantPersonas = analysis.relevantPersonas.filter((p): p is Persona =>
    VALID_PERSONAS.has(p as (typeof PERSONAS)[number]["value"])
  );

  const eventId = await prisma.$transaction(async (tx) => {
    let slug = baseSlug;
    let n = 1;
    // eslint-disable-next-line no-await-in-loop
    while (await tx.intelligenceEvent.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${baseSlug}-${++n}`;
    }

    const datelineCountryId = await resolveCountryId(tx, analysis.datelineCountryCode);
    const primaryIndustryId = await resolveIndustryId(tx, analysis.primaryIndustrySlug);
    const primarySourceCount = cluster.filter((i) => i.source.sourceType === "PRIMARY").length;

    const event = await tx.intelligenceEvent.create({
      data: {
        slug,
        headline: analysis.headline,
        dek: analysis.dek ?? null,
        whatHappened: analysis.whatHappened,
        whyItMatters: analysis.whyItMatters,
        egyptImpact: analysis.egyptImpact,
        businessImpact: analysis.businessImpact,
        whoShouldCare: analysis.whoShouldCare,
        opportunityNote: analysis.opportunityNote,
        riskNote: analysis.riskNote,
        whatHappensNext: analysis.whatHappensNext,
        bottomLine: analysis.bottomLine,
        eventDate,
        publishedAt: gate.status === "PUBLISHED" ? new Date() : null,
        status: gate.status,
        isEgyptRelated: analysis.isEgyptRelated,
        isGovernmentRelated: analysis.isGovernmentRelated,
        isMarketRelated: analysis.isMarketRelated,
        datelineCountryId,
        primaryIndustryId,
        relevantPersonas,
        sourceCount: cluster.length,
        primarySourceCount,
        isDemo,
        rejectionReason: gate.status === "PENDING_REVIEW" ? gate.reasons.join(" ") : null,
      },
    });

    for (const item of cluster) {
      await tx.eventSource.create({
        data: {
          intelligenceEventId: event.id,
          sourceId: item.sourceId,
          newsItemId: item.id,
          url: item.url,
          publishedAt: item.publishedAt,
          isPrimary: item.source.sourceType === "PRIMARY",
        },
      });
      await tx.newsItem.update({
        where: { id: item.id },
        data: { status: "LINKED", intelligenceEventId: event.id },
      });
    }

    await tx.impactScore.create({
      data: {
        intelligenceEventId: event.id,
        egyptImpactScore: analysis.scores.egyptImpactScore,
        economicImpact: analysis.scores.economicImpact,
        politicalImpact: analysis.scores.politicalImpact,
        investmentImpact: analysis.scores.investmentImpact,
        businessImpact: analysis.scores.businessImpact,
        marketImpact: analysis.scores.marketImpact,
        shortTermRelevance: analysis.scores.shortTermRelevance,
        longTermRelevance: analysis.scores.longTermRelevance,
        opportunityScore: analysis.scores.opportunityScore,
        riskScore: analysis.scores.riskScore,
        confidence: analysis.scores.confidence,
        methodology: "impact-intelligence-pipeline-v1",
      },
    });

    if (analysis.opportunity) {
      await tx.opportunity.create({
        data: {
          intelligenceEventId: event.id,
          title: analysis.opportunity.title,
          industryId: primaryIndustryId,
          whyNow: analysis.opportunity.whyNow,
          potentialEgyptianBeneficiaries: analysis.opportunity.potentialEgyptianBeneficiaries,
          potentialInternationalPartners: analysis.opportunity.potentialInternationalPartners,
          potentialRisks: analysis.opportunity.potentialRisks,
          urgency: analysis.opportunity.urgency,
          confidence: analysis.opportunity.confidence,
          status: gate.status === "PUBLISHED" ? "PUBLISHED" : "PENDING_REVIEW",
          isDemo,
        },
      });
    }

    if (analysis.risk) {
      await tx.risk.create({
        data: {
          intelligenceEventId: event.id,
          title: analysis.risk.title,
          category: analysis.risk.category,
          level: analysis.risk.level,
          probability: analysis.risk.probability,
          potentialImpact: analysis.risk.potentialImpact,
          whyItMatters: analysis.risk.whyItMatters,
          whatToMonitorNext: analysis.risk.whatToMonitorNext,
          status: gate.status === "PUBLISHED" ? "PUBLISHED" : "PENDING_REVIEW",
          isDemo,
        },
      });
    }

    const companyIds = await findCompanyIds(tx, analysis.entities.companies);
    for (const companyId of companyIds) {
      await tx.eventEntity.create({
        data: { intelligenceEventId: event.id, kind: "COMPANY", companyId },
      });
    }
    const personIds = await findPersonIds(tx, analysis.entities.people);
    for (const personId of personIds) {
      await tx.eventEntity.create({
        data: { intelligenceEventId: event.id, kind: "PERSON", personId },
      });
    }
    const orgIds = await findOrganizationIds(tx, analysis.entities.organizations);
    for (const organizationId of orgIds) {
      await tx.eventEntity.create({
        data: { intelligenceEventId: event.id, kind: "ORGANIZATION", organizationId },
      });
    }
    if (datelineCountryId) {
      await tx.eventEntity.create({
        data: { intelligenceEventId: event.id, kind: "COUNTRY", countryId: datelineCountryId, role: "dateline" },
      });
    }

    return event.id;
  });

  return { intelligenceEventId: eventId };
}
