import { describe, it, expect } from "vitest";
import { PERSONAS, REGIONS, RISK_CATEGORIES, SOURCE_TYPES } from "@/lib/constants";

// Sanity check that the client-safe constant lists (which intentionally
// duplicate prisma/schema.prisma enums rather than importing them — see
// the comment at the top of constants.ts) haven't silently drifted into
// an inconsistent shape.

describe("constants", () => {
  it("PERSONAS values are unique, upper-snake-case strings", () => {
    const values = PERSONAS.map((p) => p.value);
    expect(new Set(values).size).toBe(values.length);
    for (const v of values) expect(v).toMatch(/^[A-Z_]+$/);
  });

  it("REGIONS includes EGYPT and every persona has a non-empty label", () => {
    expect(REGIONS.some((r) => r.value === "EGYPT")).toBe(true);
    for (const p of PERSONAS) expect(p.label.length).toBeGreaterThan(0);
  });

  it("RISK_CATEGORIES matches the Prisma RiskCategory enum values", () => {
    const expected = [
      "POLITICAL", "CURRENCY", "INTEREST_RATE", "COMMODITY", "ENERGY",
      "TRADE", "SUPPLY_CHAIN", "GEOPOLITICAL", "REGULATORY", "MARKET",
    ];
    expect(RISK_CATEGORIES.map((r) => r.value).sort()).toEqual(expected.sort());
  });

  it("SOURCE_TYPES matches the Prisma SourceType enum values", () => {
    expect([...SOURCE_TYPES].sort()).toEqual(["PRIMARY", "SECONDARY", "TERTIARY"]);
  });
});
