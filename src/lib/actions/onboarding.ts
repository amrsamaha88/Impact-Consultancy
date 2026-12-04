"use server";

import { redirect } from "next/navigation";
import type { Persona } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { onboardingSchema } from "@/lib/validation/onboarding";
import { writeAuditLog } from "@/lib/audit";

export type OnboardingActionState =
  | { error?: string; fieldErrors?: Record<string, string[]> }
  | undefined;

export async function completeOnboardingAction(
  _prev: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const user = await requireUser("/onboarding");

  const parsed = onboardingSchema.safeParse({
    jobTitle: formData.get("jobTitle") ?? "",
    persona: formData.get("persona"),
    company: formData.get("company") ?? "",
    countryId: formData.get("countryId"),
    industryId: formData.get("industryId"),
    interestIndustryIds: formData.getAll("interestIndustryIds"),
    interestCountryIds: formData.getAll("interestCountryIds"),
    topics: String(formData.get("topics") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    watchCompanyIds: formData.getAll("watchCompanyIds"),
    watchPersonIds: formData.getAll("watchPersonIds"),
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  await prisma.$transaction(async (tx) => {
    await tx.userProfile.update({
      where: { userId: user.id },
      data: {
        jobTitle: data.jobTitle || null,
        persona: data.persona as Persona,
        company: data.company || null,
        countryId: data.countryId,
        industryId: data.industryId,
      },
    });

    await tx.userIndustryInterest.deleteMany({ where: { userId: user.id } });
    if (data.interestIndustryIds.length) {
      await tx.userIndustryInterest.createMany({
        data: data.interestIndustryIds.map((industryId) => ({
          userId: user.id,
          industryId,
        })),
        skipDuplicates: true,
      });
    }

    await tx.userCountryInterest.deleteMany({ where: { userId: user.id } });
    if (data.interestCountryIds.length) {
      await tx.userCountryInterest.createMany({
        data: data.interestCountryIds.map((countryId) => ({
          userId: user.id,
          countryId,
        })),
        skipDuplicates: true,
      });
    }

    await tx.userTopicInterest.deleteMany({ where: { userId: user.id } });
    if (data.topics.length) {
      await tx.userTopicInterest.createMany({
        data: data.topics.map((topic) => ({ userId: user.id, topic })),
        skipDuplicates: true,
      });
    }

    if (data.watchCompanyIds.length) {
      await tx.watchlistItem.createMany({
        data: data.watchCompanyIds.map((companyId) => ({
          userId: user.id,
          kind: "COMPANY" as const,
          companyId,
        })),
        skipDuplicates: true,
      });
    }
    if (data.watchPersonIds.length) {
      await tx.watchlistItem.createMany({
        data: data.watchPersonIds.map((personId) => ({
          userId: user.id,
          kind: "PERSON" as const,
          personId,
        })),
        skipDuplicates: true,
      });
    }
  });

  await writeAuditLog({
    userId: user.id,
    action: "user.onboarding_completed",
    metadata: { persona: data.persona },
  });

  redirect("/dashboard");
}
