import { describe, it, expect } from "vitest";
import { slugify, clamp, formatDate, initials, formatCompactNumber } from "@/lib/utils";

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Egypt Signs LNG Deal")).toBe("egypt-signs-lng-deal");
  });
  it("strips punctuation", () => {
    expect(slugify("CBE holds rate at 27.25%!")).toBe("cbe-holds-rate-at-27-25");
  });
  it("trims leading/trailing hyphens", () => {
    expect(slugify("  --hello--  ")).toBe("hello");
  });
});

describe("clamp", () => {
  it("clamps below the minimum", () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });
  it("clamps above the maximum", () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });
  it("passes through values in range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
});

describe("initials", () => {
  it("takes the first letter of the first two words", () => {
    expect(initials("Nadia El-Sayed")).toBe("NE");
  });
  it("handles a single name", () => {
    expect(initials("Cher")).toBe("C");
  });
});

describe("formatDate", () => {
  it("formats a date as 'D Mon YYYY'", () => {
    expect(formatDate(new Date("2026-09-14T12:00:00Z"))).toBe("14 Sep 2026");
  });
});

describe("formatCompactNumber", () => {
  it("compacts large numbers", () => {
    expect(formatCompactNumber(1500000)).toBe("1.5M");
  });
});
