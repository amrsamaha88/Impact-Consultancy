"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { writeAuditLog } from "@/lib/audit";

const createAlertSchema = z.object({
  label: z.string().trim().min(3).max(120),
  keyword: z.string().trim().min(2).max(80),
  minPriority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  emailEnabled: z.boolean().default(true),
});

export type AlertActionState = { error?: string; fieldErrors?: Record<string, string[]> } | undefined;

/// Quick keyword alert creation — the most common case from spec §21
/// ("Alert me when something important happens involving Egypt LNG").
/// Company/person/industry-scoped rules are created from their detail
/// pages via createEntityAlertAction below.
export async function createKeywordAlertAction(
  _prev: AlertActionState,
  formData: FormData
): Promise<AlertActionState> {
  const user = await requireUser();
  const parsed = createAlertSchema.safeParse({
    label: formData.get("label"),
    keyword: formData.get("keyword"),
    minPriority: formData.get("minPriority") || "MEDIUM",
    emailEnabled: formData.get("emailEnabled") === "on",
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  await prisma.alertRule.create({
    data: {
      userId: user.id,
      label: parsed.data.label,
      kind: "KEYWORD",
      keyword: parsed.data.keyword,
      minPriority: parsed.data.minPriority,
      emailEnabled: parsed.data.emailEnabled,
    },
  });
  await writeAuditLog({ userId: user.id, action: "alert.create", metadata: { kind: "KEYWORD" } });
  revalidatePath("/dashboard/watchlist");
}

export async function deleteAlertRuleAction(ruleId: string): Promise<void> {
  const user = await requireUser();
  await prisma.alertRule.deleteMany({ where: { id: ruleId, userId: user.id } });
  await writeAuditLog({ userId: user.id, action: "alert.delete", targetId: ruleId });
  revalidatePath("/dashboard/watchlist");
}

export async function toggleAlertRuleAction(ruleId: string, isActive: boolean): Promise<void> {
  const user = await requireUser();
  await prisma.alertRule.updateMany({
    where: { id: ruleId, userId: user.id },
    data: { isActive },
  });
  revalidatePath("/dashboard/watchlist");
}

export async function markAlertDeliveryReadAction(deliveryId: string): Promise<void> {
  const user = await requireUser();
  await prisma.alertDelivery.updateMany({
    where: { id: deliveryId, alertRule: { userId: user.id } },
    data: { isRead: true },
  });
  revalidatePath("/dashboard/watchlist");
}
