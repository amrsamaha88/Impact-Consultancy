import { z } from "zod";

// Validates the model's JSON output before we trust it with a database
// write. The system prompt is the first line of defense; this is the
// second — malformed or out-of-range output gets rejected rather than
// silently corrupting an IntelligenceEvent.

const scoreSchema = z.number().int().min(0).max(10);

export const analyzeEventResultSchema = z.object({
  headline: z.string().min(3).max(200),
  dek: z.string().max(300).nullable().optional(),
  whatHappened: z.string().nullable(),
  whyItMatters: z.string().nullable(),
  egyptImpact: z.string().nullable(),
  businessImpact: z.string().nullable(),
  whoShouldCare: z.string().nullable(),
  opportunityNote: z.string().nullable(),
  riskNote: z.string().nullable(),
  whatHappensNext: z.string().nullable(),
  bottomLine: z.string().nullable(),
  isEgyptRelated: z.boolean(),
  isGovernmentRelated: z.boolean(),
  isMarketRelated: z.boolean(),
  datelineCountryCode: z.string().length(2).nullable().optional(),
  primaryIndustrySlug: z.string().nullable(),
  relevantPersonas: z.array(z.string()).default([]),
  scores: z.object({
    egyptImpactScore: scoreSchema,
    economicImpact: scoreSchema,
    politicalImpact: scoreSchema,
    investmentImpact: scoreSchema,
    businessImpact: scoreSchema,
    marketImpact: scoreSchema,
    shortTermRelevance: scoreSchema,
    longTermRelevance: scoreSchema,
    opportunityScore: scoreSchema,
    riskScore: scoreSchema,
    confidence: z.number().int().min(0).max(100),
  }),
  opportunity: z
    .object({
      title: z.string(),
      whyNow: z.string(),
      potentialEgyptianBeneficiaries: z.string(),
      potentialInternationalPartners: z.string().nullable(),
      potentialRisks: z.string(),
      urgency: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]),
      confidence: z.number().int().min(0).max(100),
    })
    .nullable(),
  risk: z
    .object({
      title: z.string(),
      category: z.enum([
        "POLITICAL",
        "CURRENCY",
        "INTEREST_RATE",
        "COMMODITY",
        "ENERGY",
        "TRADE",
        "SUPPLY_CHAIN",
        "GEOPOLITICAL",
        "REGULATORY",
        "MARKET",
      ]),
      level: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
      probability: z.number().int().min(0).max(100).nullable(),
      potentialImpact: z.string(),
      whyItMatters: z.string(),
      whatToMonitorNext: z.string(),
    })
    .nullable(),
  entities: z.object({
    companies: z.array(z.string()).default([]),
    people: z.array(z.string()).default([]),
    organizations: z.array(z.string()).default([]),
    countries: z.array(z.string()).default([]),
  }),
});

export type AnalyzeEventResult = z.infer<typeof analyzeEventResultSchema>;
