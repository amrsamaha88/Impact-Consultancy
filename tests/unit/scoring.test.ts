import { describe, it, expect } from "vitest";
import { scoreEventForUser, type FeedEvent, type PersonalizationProfile } from "@/lib/intelligence/feed";

function event(overrides: Record<string, unknown>): FeedEvent {
  return {
    id: "e1",
    headline: "Test event",
    dek: null,
    whatHappened: "Something happened",
    primaryIndustryId: null,
    datelineCountryId: null,
    relevantPersonas: [],
    eventDate: new Date(),
    impactScore: { egyptImpactScore: 5 },
    ...overrides,
  } as unknown as FeedEvent;
}

function profile(overrides: Partial<PersonalizationProfile> = {}): PersonalizationProfile {
  return {
    industryIds: new Set(),
    countryIds: new Set(),
    persona: null,
    topics: [],
    ...overrides,
  };
}

describe("scoreEventForUser", () => {
  it("scores a plain event at roughly its Egypt Impact Score", () => {
    const score = scoreEventForUser(event({ eventDate: new Date() }), profile());
    expect(score).toBeGreaterThan(4);
    expect(score).toBeLessThanOrEqual(5);
  });

  it("boosts events matching the user's industry interest", () => {
    const base = event({ primaryIndustryId: "ind-1", eventDate: new Date() });
    const withInterest = scoreEventForUser(base, profile({ industryIds: new Set(["ind-1"]) }));
    const withoutInterest = scoreEventForUser(base, profile());
    expect(withInterest).toBeGreaterThan(withoutInterest);
  });

  it("boosts events matching the user's country interest", () => {
    const base = event({ datelineCountryId: "c-eg", eventDate: new Date() });
    const withInterest = scoreEventForUser(base, profile({ countryIds: new Set(["c-eg"]) }));
    const withoutInterest = scoreEventForUser(base, profile());
    expect(withInterest).toBeGreaterThan(withoutInterest);
  });

  it("boosts events matching the user's persona", () => {
    const base = event({ relevantPersonas: ["CFO"], eventDate: new Date() });
    const matching = scoreEventForUser(base, profile({ persona: "CFO" }));
    const nonMatching = scoreEventForUser(base, profile({ persona: "LAWYER" }));
    expect(matching).toBeGreaterThan(nonMatching);
  });

  it("boosts events matching a topic keyword", () => {
    const base = event({ headline: "Egypt LNG export deal signed", eventDate: new Date() });
    const matching = scoreEventForUser(base, profile({ topics: ["lng"] }));
    const nonMatching = scoreEventForUser(base, profile({ topics: ["healthcare"] }));
    expect(matching).toBeGreaterThan(nonMatching);
  });

  it("penalizes older stories relative to newer ones at equal relevance", () => {
    const old = event({ eventDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) });
    const recent = event({ eventDate: new Date() });
    expect(scoreEventForUser(recent, profile())).toBeGreaterThan(scoreEventForUser(old, profile()));
  });
});
