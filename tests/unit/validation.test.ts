import { describe, it, expect } from "vitest";
import { registerSchema, loginSchema } from "@/lib/validation/auth";
import { onboardingSchema } from "@/lib/validation/onboarding";
import { changePasswordSchema } from "@/lib/validation/settings";

describe("registerSchema", () => {
  it("accepts a valid registration", () => {
    const result = registerSchema.safeParse({
      name: "Nadia El-Sayed",
      email: "Nadia@Example.com",
      password: "correcthorse1",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      // email is normalized to lowercase
      expect(result.data.email).toBe("nadia@example.com");
    }
  });

  it("rejects a password with no digit", () => {
    const result = registerSchema.safeParse({
      name: "Nadia",
      email: "nadia@example.com",
      password: "onlylettersnodigits",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a short password", () => {
    const result = registerSchema.safeParse({
      name: "Nadia",
      email: "nadia@example.com",
      password: "short1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Nadia",
      email: "not-an-email",
      password: "correcthorse1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a one-character name", () => {
    const result = registerSchema.safeParse({
      name: "N",
      email: "nadia@example.com",
      password: "correcthorse1",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts any non-empty password (no strength check on login)", () => {
    const result = loginSchema.safeParse({ email: "a@b.com", password: "x" });
    expect(result.success).toBe(true);
  });

  it("rejects a missing password", () => {
    const result = loginSchema.safeParse({ email: "a@b.com", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("onboardingSchema", () => {
  it("accepts a minimal valid submission", () => {
    const result = onboardingSchema.safeParse({
      persona: "CFO",
      countryId: "country-1",
      industryId: "industry-1",
      interestIndustryIds: [],
      interestCountryIds: [],
      topics: [],
      watchCompanyIds: [],
      watchPersonIds: [],
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid persona", () => {
    const result = onboardingSchema.safeParse({
      persona: "WIZARD",
      countryId: "country-1",
      industryId: "industry-1",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a missing country", () => {
    const result = onboardingSchema.safeParse({
      persona: "CFO",
      countryId: "",
      industryId: "industry-1",
    });
    expect(result.success).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  it("rejects mismatched confirmation", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "old",
      newPassword: "newpassword1",
      confirmPassword: "different1",
    });
    expect(result.success).toBe(false);
  });

  it("accepts matching, sufficiently strong passwords", () => {
    const result = changePasswordSchema.safeParse({
      currentPassword: "old",
      newPassword: "newpassword1",
      confirmPassword: "newpassword1",
    });
    expect(result.success).toBe(true);
  });
});
