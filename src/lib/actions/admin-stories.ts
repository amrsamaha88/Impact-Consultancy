"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { writeAuditLog } from "@/lib/audit";
import { evaluateAlertsForEvent } from "@/lib/pipeline/alerts";

export async function approveStoryAction(eventId: string): Promise<void> {
  const admin = await requireAdmin();

  const event = await prisma.intelligenceEvent.update({
    where: { id: eventId },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
      reviewedByUserId: admin.id,
      reviewedAt: new Date(),
      rejectionReason: null,
    },
    include: { impactScore: true },
  });
  await writeAuditLog({ userId: admin.id, action: "admin.story_approve", targetId: eventId });

  // Fire alerts now that the story is actually published — mirrors what
  // the pipeline does at auto-publish time (lib/pipeline/run.ts).
  if (event.impactScore) {
    await evaluateAlertsForEvent({
      intelligenceEventId: eventId,
      egyptImpactScore: event.impactScore.egyptImpactScore,
    });
  }

  revalidatePath("/admin/stories");
  revalidatePath(`/dashboard/story/${event.slug}`);
}

export async function rejectStoryAction(eventId: string, reason: string): Promise<void> {
  const admin = await requireAdmin();
  await prisma.intelligenceEvent.update({
    where: { id: eventId },
    data: {
      status: "REJECTED",
      reviewedByUserId: admin.id,
      reviewedAt: new Date(),
      rejectionReason: reason || "Rejected by admin.",
    },
  });
  await writeAuditLog({
    userId: admin.id,
    action: "admin.story_reject",
    targetId: eventId,
    metadata: { reason },
  });
  revalidatePath("/admin/stories");
}

export interface UpdateStoryInput {
  headline: string;
  dek: string;
  whatHappened: string;
  whyItMatters: string;
  egyptImpact: string;
  businessImpact: string;
  bottomLine: string;
}

export async function updateStoryContentAction(eventId: string, data: UpdateStoryInput): Promise<void> {
  const admin = await requireAdmin();
  const event = await prisma.intelligenceEvent.update({ where: { id: eventId }, data });
  await writeAuditLog({ userId: admin.id, action: "admin.story_edit", targetId: eventId });
  revalidatePath("/admin/stories");
  revalidatePath(`/dashboard/story/${event.slug}`);
}
