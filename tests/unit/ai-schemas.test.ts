import { describe, it, expect } from "vitest";
import { analyzeEventResultSchema } from "@/lib/ai/schemas";
import { parseJsonResponse } from "@/lib/ai/json";

const VALID = {
  headline: "Egypt signs LNG export framework",
  dek: "A new agreement.",
  whatHappened: "The ministry announced a framework.",
  whyItMatters: "It matters for exports.",
  egyptImpact: "Boosts foreign currency.",
  businessImpact: "Good for energy companies.",
  whoShouldCare: "Energy executives.",
  opportunityNote: null,
  riskNote: null,
  whatHappensNext: null,
  bottomLine: "Bottom line: exports could rise.",
  isEgyptRelated: true,
  isGovernmentRelated: true,
  isMarketRelated: false,
  datelineCountryCode: "EG",
  primaryIndustrySlug: "lng",
  relevantPersonas: ["CEO", "INVESTOR"],
  scores: {
    egyptImpactScore: 8,
    economicImpact: 8,
    politicalImpact: 5,
    investmentImpact: 7,
    businessImpact: 7,
    marketImpact: 3,
    shortTermRelevance: 6,
    longTermRelevance: 9,
    opportunityScore: 7,
    riskScore: 2,
    confidence: 80,
  },
  opportunity: null,
  risk: null,
  entities: { companies: [], people: [], organizations: [], countries: [] },
};

describe("analyzeEventResultSchema", () => {
  it("accepts a well-formed AI response", () => {
    const result = analyzeEventResultSchema.safeParse(VALID);
    expect(result.success).toBe(true);
  });

  it("rejects a score outside 0-10", () => {
    const result = analyzeEventResultSchema.safeParse({
      ...VALID,
      scores: { ...VALID.scores, egyptImpactScore: 15 },
    });
    expect(result.success).toBe(false);
  });

  it("rejects a confidence outside 0-100", () => {
    const result = analyzeEventResultSchema.safeParse({
      ...VALID,
      scores: { ...VALID.scores, confidence: 150 },
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid risk category", () => {
    const result = analyzeEventResultSchema.safeParse({
      ...VALID,
      risk: {
        title: "x",
        category: "ALIEN_INVASION",
        level: "HIGH",
        probability: 50,
        potentialImpact: "x",
        whyItMatters: "x",
        whatToMonitorNext: "x",
      },
    });
    expect(result.success).toBe(false);
  });

  it("rejects a missing headline", () => {
    const { headline: _headline, ...withoutHeadline } = VALID;
    const result = analyzeEventResultSchema.safeParse(withoutHeadline);
    expect(result.success).toBe(false);
  });

  it("accepts null for optional narrative fields (insufficient information)", () => {
    const result = analyzeEventResultSchema.safeParse({
      ...VALID,
      whyItMatters: null,
      egyptImpact: null,
      whatHappensNext: null,
    });
    expect(result.success).toBe(true);
  });
});

describe("parseJsonResponse", () => {
  it("parses plain JSON", () => {
    expect(parseJsonResponse<{ a: number }>('{"a": 1}')).toEqual({ a: 1 });
  });

  it("strips markdown code fences", () => {
    expect(parseJsonResponse<{ a: number }>('```json\n{"a": 1}\n```')).toEqual({ a: 1 });
  });

  it("returns null for invalid JSON instead of throwing", () => {
    expect(parseJsonResponse("not json at all")).toBeNull();
  });
});
