import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword, DUMMY_HASH } from "@/lib/auth/password";

describe("password hashing", () => {
  it("hashes a password to something other than the plain text", async () => {
    const hash = await hashPassword("correcthorse1");
    expect(hash).not.toBe("correcthorse1");
    expect(hash.startsWith("$2")).toBe(true); // bcrypt format
  });

  it("verifies a correct password", async () => {
    const hash = await hashPassword("correcthorse1");
    expect(await verifyPassword("correcthorse1", hash)).toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const hash = await hashPassword("correcthorse1");
    expect(await verifyPassword("wrongpassword1", hash)).toBe(false);
  });

  it("produces different hashes for the same password (random salt)", async () => {
    const [a, b] = await Promise.all([hashPassword("samepassword1"), hashPassword("samepassword1")]);
    expect(a).not.toBe(b);
  });

  it("the dummy hash used for timing-safety never matches a real password", async () => {
    expect(await verifyPassword("anything", DUMMY_HASH)).toBe(false);
  });
});
