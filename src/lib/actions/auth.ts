"use server";

import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword, DUMMY_HASH } from "@/lib/auth/password";
import { createSession, destroySession, getSessionUser, getRequestMeta } from "@/lib/auth/session";
import { registerSchema, loginSchema } from "@/lib/validation/auth";
import { rateLimit, RATE_LIMITS } from "@/lib/rateLimit";
import { writeAuditLog } from "@/lib/audit";

export type AuthActionState =
  | { error?: string; fieldErrors?: Record<string, string[]> }
  | undefined;

export async function registerAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const { ipAddress } = await getRequestMeta();
  const rl = rateLimit(
    `register:${ipAddress ?? "unknown"}`,
    RATE_LIMITS.register.limit,
    RATE_LIMITS.register.windowMs
  );
  if (!rl.allowed) {
    return { error: "Too many registration attempts. Try again in a while." };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists. Try logging in." };
  }

  const passwordHash = await hashPassword(password);
  const freePlan = await prisma.plan.findUnique({ where: { code: "FREE" } });

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      profile: { create: { name } },
      preference: { create: {} },
      emailSubscription: {
        create: { unsubscribeToken: crypto.randomBytes(24).toString("hex") },
      },
      ...(freePlan
        ? { subscription: { create: { planId: freePlan.id, status: "ACTIVE" } } }
        : {}),
    },
  });

  await createSession(user.id);
  await writeAuditLog({ userId: user.id, action: "user.register", ipAddress });
  redirect("/onboarding");
}

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const { ipAddress } = await getRequestMeta();

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { email, password } = parsed.data;

  const rl = rateLimit(
    `login:${ipAddress ?? "unknown"}:${email}`,
    RATE_LIMITS.login.limit,
    RATE_LIMITS.login.windowMs
  );
  if (!rl.allowed) {
    return { error: "Too many attempts. Try again in a few minutes." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  // Always run a bcrypt compare, even for a nonexistent user, so response
  // timing doesn't leak whether the email is registered.
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !ok) {
    await writeAuditLog({
      action: "user.login_failed",
      actorLabel: email,
      ipAddress,
    });
    return { error: "Incorrect email or password." };
  }
  if (!user.isActive) {
    return { error: "This account has been deactivated. Contact support." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  await createSession(user.id);
  await writeAuditLog({ userId: user.id, action: "user.login", ipAddress });

  const next = formData.get("next");
  const safeNext =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/dashboard";
  redirect(safeNext);
}

export async function logoutAction(): Promise<void> {
  const user = await getSessionUser();
  await destroySession();
  if (user) {
    await writeAuditLog({ userId: user.id, action: "user.logout" });
  }
  redirect("/");
}
