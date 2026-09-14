import { describe, it, expect } from "vitest";
import { estimateCostUsd } from "@/lib/ai/pricing";

describe("estimateCostUsd", () => {
  it("computes cost for a known model", () => {
    // claude-sonnet-5: $2/$10 per million tokens
    const cost = estimateCostUsd("claude-sonnet-5", 1_000_000, 1_000_000);
    expect(cost).toBeCloseTo(12, 5);
  });

  it("returns null for an unknown model", () => {
    expect(estimateCostUsd("some-future-model", 1000, 1000)).toBeNull();
  });

  it("scales linearly with token count", () => {
    const small = estimateCostUsd("claude-haiku-4-5", 1000, 0)!;
    const large = estimateCostUsd("claude-haiku-4-5", 10_000, 0)!;
    expect(large).toBeCloseTo(small * 10, 5);
  });
});
