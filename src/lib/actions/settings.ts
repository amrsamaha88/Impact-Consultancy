"use server";

import { revalidatePath } from "next/cache";
import type { Persona } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { verifyPassword, hashPassword } from "@/lib/auth/password";
import { updateProfileSchema, changePasswordSchema } from "@/lib/validation/settings";
import { writeAuditLog } from "@/lib/audit";

export type SettingsActionState =
  | { error?: string; fieldErrors?: Record<string, string[]>; success?: string }
  | undefined;

export async function updateProfileAction(
  _prev: SettingsActionState,
  formData: FormData
): Promise<SettingsActionState> {
  const user = await requireUser();
  const parsed = updateProfileSchema.safeParse({
    name: formData.get("name"),
    jobTitle: formData.get("jobTitle") ?? "",
    company: formData.get("company") ?? "",
    persona: formData.get("persona"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  await prisma.userProfile.update({
    where: { userId: user.id },
    data: {
      name: parsed.data.name,
      jobTitle: parsed.data.jobTitle || null,
      company: parsed.data.company || null,
      persona: parsed.data.persona as Persona,
    },
  });
  await writeAuditLog({ userId: user.id, action: "user.profile_updated" });
  revalidatePath("/dashboard/settings");
  return { success: "Profile updated." };
}

export async function updateEmailPreferencesAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  await prisma.emailSubscription.update({
    where: { userId: user.id },
    data: {
      isDailyBriefEnabled: formData.get("isDailyBriefEnabled") === "on",
      isAlertEmailEnabled: formData.get("isAlertEmailEnabled") === "on",
    },
  });
  revalidatePath("/dashboard/settings");
}

export async function changePasswordAction(
  _prev: SettingsActionState,
  formData: FormData
): Promise<SettingsActionState> {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const ok = await verifyPassword(parsed.data.currentPassword, user.passwordHash);
  if (!ok) return { error: "Current password is incorrect." };

  const newHash = await hashPassword(parsed.data.newPassword);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: newHash } });
  await writeAuditLog({ userId: user.id, action: "user.password_changed" });
  return { success: "Password updated." };
}
