import type { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";
import { hashPassword } from "../../src/lib/auth/password";

/// Seeds one admin account so there's a way into /admin on a fresh
/// database. Configurable via env so this is safe to run in any
/// environment (never a hardcoded production password) — see
/// ENVIRONMENT_VARIABLES.md.
export async function seedAdminUser(prisma: PrismaClient) {
  const email = process.env.ADMIN_EMAIL ?? "admin@impact-intelligence.local";
  const password = process.env.ADMIN_PASSWORD ?? "ChangeMe123!";

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Admin user already exists: ${email}`);
    return;
  }

  const passwordHash = await hashPassword(password);
  const executivePlan = await prisma.plan.findUnique({ where: { code: "EXECUTIVE" } });

  await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: "ADMIN",
      emailVerifiedAt: new Date(),
      profile: {
        create: {
          name: "Impact Intelligence Admin",
          jobTitle: "Platform Administrator",
          persona: "CORPORATE_EXECUTIVE",
        },
      },
      preference: { create: {} },
      emailSubscription: {
        create: { unsubscribeToken: crypto.randomBytes(24).toString("hex") },
      },
      ...(executivePlan
        ? { subscription: { create: { planId: executivePlan.id, status: "ACTIVE" } } }
        : {}),
    },
  });

  console.log(
    `Admin user created: ${email} / ${password} (change this — see ENVIRONMENT_VARIABLES.md)`
  );
}
