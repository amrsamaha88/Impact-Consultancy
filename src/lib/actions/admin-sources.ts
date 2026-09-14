"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { writeAuditLog } from "@/lib/audit";
import { sourceFormSchema } from "@/lib/validation/admin";
import { ingestSource } from "@/lib/pipeline/ingest";

export type SourceActionState = { error?: string; fieldErrors?: Record<string, string[]> } | undefined;

function readSourceForm(formData: FormData) {
  return sourceFormSchema.safeParse({
    name: formData.get("name"),
    sourceType: formData.get("sourceType"),
    kind: formData.get("kind"),
    url: formData.get("url"),
    rssUrl: formData.get("rssUrl") || "",
    ingestMethod: formData.get("ingestMethod"),
    credibilityScore: formData.get("credibilityScore"),
    priority: formData.get("priority"),
    isActive: formData.get("isActive") === "on",
    notes: formData.get("notes") || "",
  });
}

export async function createSourceAction(
  _prev: SourceActionState,
  formData: FormData
): Promise<SourceActionState> {
  const admin = await requireAdmin();
  const parsed = readSourceForm(formData);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;
  await prisma.source.create({
    data: {
      name: data.name,
      sourceType: data.sourceType as never,
      kind: data.kind as never,
      url: data.url,
      rssUrl: data.rssUrl || null,
      ingestMethod: data.ingestMethod,
      credibilityScore: data.credibilityScore,
      priority: data.priority,
      isActive: data.isActive,
      notes: data.notes || null,
    },
  });
  await writeAuditLog({ userId: admin.id, action: "admin.source_create", metadata: { name: data.name } });
  revalidatePath("/admin/sources");
}

export async function updateSourceAction(
  sourceId: string,
  _prev: SourceActionState,
  formData: FormData
): Promise<SourceActionState> {
  const admin = await requireAdmin();
  const parsed = readSourceForm(formData);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;
  await prisma.source.update({
    where: { id: sourceId },
    data: {
      name: data.name,
      sourceType: data.sourceType as never,
      kind: data.kind as never,
      url: data.url,
      rssUrl: data.rssUrl || null,
      ingestMethod: data.ingestMethod,
      credibilityScore: data.credibilityScore,
      priority: data.priority,
      isActive: data.isActive,
      notes: data.notes || null,
    },
  });
  await writeAuditLog({ userId: admin.id, action: "admin.source_update", targetId: sourceId });
  revalidatePath("/admin/sources");
  revalidatePath(`/admin/sources/${sourceId}`);
}

export async function toggleSourceActiveAction(sourceId: string, isActive: boolean): Promise<void> {
  const admin = await requireAdmin();
  await prisma.source.update({ where: { id: sourceId }, data: { isActive } });
  await writeAuditLog({
    userId: admin.id,
    action: "admin.source_toggle",
    targetId: sourceId,
    metadata: { isActive },
  });
  revalidatePath("/admin/sources");
}

export async function checkSourceNowAction(sourceId: string): Promise<{ itemsFound: number; itemsNew: number }> {
  const admin = await requireAdmin();
  const source = await prisma.source.findUniqueOrThrow({ where: { id: sourceId } });
  const result = await ingestSource(source);
  await writeAuditLog({ userId: admin.id, action: "admin.source_check_now", targetId: sourceId });
  revalidatePath("/admin/sources");
  revalidatePath(`/admin/sources/${sourceId}`);
  return { itemsFound: result.itemsFound, itemsNew: result.itemsNew };
}
