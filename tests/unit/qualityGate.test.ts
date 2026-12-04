import { describe, it, expect } from "vitest";
import { runQualityGate } from "@/lib/pipeline/qualityGate";
import type { AnalyzeEventResult } from "@/lib/ai/schemas";
import type { NewsItemWithSource } from "@/lib/pipeline/analyze";

function makeAnalysis(overrides: Partial<AnalyzeEventResult> = {}): AnalyzeEventResult {
  return {
    headline: "Test headline",
    dek: null,
    whatHappened: "Something happened.",
    whyItMatters: "It matters.",
    egyptImpact: "Egypt is affected.",
    businessImpact: "Business impact.",
    whoShouldCare: "CFOs.",
    opportunityNote: null,
    riskNote: null,
    whatHappensNext: null,
    bottomLine: "Bottom line: it matters.",
    isEgyptRelated: true,
    isGovernmentRelated: false,
    isMarketRelated: false,
    datelineCountryCode: "EG",
    primaryIndustrySlug: "banking",
    relevantPersonas: [],
    scores: {
      egyptImpactScore: 7,
      economicImpact: 7,
      politicalImpact: 3,
      investmentImpact: 5,
      businessImpact: 5,
      marketImpact: 5,
      shortTermRelevance: 6,
      longTermRelevance: 5,
      opportunityScore: 3,
      riskScore: 3,
      confidence: 85,
    },
    opportunity: null,
    risk: null,
    entities: { companies: [], people: [], organizations: [], countries: [] },
    ...overrides,
  };
}

function source(sourceType: "PRIMARY" | "SECONDARY" | "TERTIARY"): NewsItemWithSource {
  return {
    id: "news-1",
    sourceId: "src-1",
    title: "x",
    url: "https://example.org/x",
    excerpt: null,
    author: null,
    publishedAt: new Date(),
    fetchedAt: new Date(),
    language: "en",
    rawHash: "h",
    status: "RAW",
    intelligenceEventId: null,
    source: { sourceType } as NewsItemWithSource["source"],
  } as NewsItemWithSource;
}

describe("runQualityGate", () => {
  it("auto-publishes a high-confidence, primary-sourced, complete story", () => {
    const outcome = runQualityGate([source("PRIMARY")], makeAnalysis());
    expect(outcome.status).toBe("PUBLISHED");
    expect(outcome.reasons).toHaveLength(0);
  });

  it("queues a low-confidence story for review even with a primary source", () => {
    const outcome = runQualityGate(
      [source("PRIMARY")],
      makeAnalysis({ scores: { ...makeAnalysis().scores, confidence: 20 } })
    );
    expect(outcome.status).toBe("PENDING_REVIEW");
    expect(outcome.reasons.join(" ")).toMatch(/confidence/i);
  });

  it("queues a single secondary-source story for review", () => {
    const outcome = runQualityGate([source("SECONDARY")], makeAnalysis());
    expect(outcome.status).toBe("PENDING_REVIEW");
    expect(outcome.reasons.join(" ")).toMatch(/primary/i);
  });

  it("auto-publishes two corroborating secondary sources even without a primary", () => {
    const outcome = runQualityGate([source("SECONDARY"), source("SECONDARY")], makeAnalysis());
    expect(outcome.status).toBe("PUBLISHED");
  });

  it("queues a story marked Egypt-related but missing an Egypt impact statement", () => {
    const outcome = runQualityGate(
      [source("PRIMARY")],
      makeAnalysis({ egyptImpact: null })
    );
    expect(outcome.status).toBe("PENDING_REVIEW");
    expect(outcome.reasons.join(" ")).toMatch(/egypt impact/i);
  });

  it("queues a story missing required fields", () => {
    const outcome = runQualityGate([source("PRIMARY")], makeAnalysis({ bottomLine: "" as never }));
    expect(outcome.status).toBe("PENDING_REVIEW");
  });
});
