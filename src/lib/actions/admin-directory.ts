"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { writeAuditLog } from "@/lib/audit";
import { slugify } from "@/lib/utils";
import { companyFormSchema, personFormSchema } from "@/lib/validation/admin";

export type DirectoryActionState = { error?: string; fieldErrors?: Record<string, string[]> } | undefined;

export async function createCompanyAction(
  _prev: DirectoryActionState,
  formData: FormData
): Promise<DirectoryActionState> {
  const admin = await requireAdmin();
  const parsed = companyFormSchema.safeParse({
    name: formData.get("name"),
    ticker: formData.get("ticker") || "",
    market: formData.get("market") || "",
    isMonitored: formData.get("isMonitored") === "on",
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { name, ticker, market, isMonitored } = parsed.data;
  await prisma.company.create({
    data: {
      name,
      slug: `${slugify(name)}-${Date.now().toString(36)}`,
      ticker: ticker || null,
      market: market || null,
      isMonitored,
    },
  });
  await writeAuditLog({ userId: admin.id, action: "admin.company_create", metadata: { name } });
  revalidatePath("/admin/companies");
}

export async function toggleCompanyMonitoredAction(companyId: string, isMonitored: boolean): Promise<void> {
  const admin = await requireAdmin();
  await prisma.company.update({ where: { id: companyId }, data: { isMonitored } });
  await writeAuditLog({ userId: admin.id, action: "admin.company_toggle", targetId: companyId });
  revalidatePath("/admin/companies");
}

export async function createPersonAction(
  _prev: DirectoryActionState,
  formData: FormData
): Promise<DirectoryActionState> {
  const admin = await requireAdmin();
  const parsed = personFormSchema.safeParse({
    name: formData.get("name"),
    position: formData.get("position") || "",
    isMonitored: formData.get("isMonitored") === "on",
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { name, position, isMonitored } = parsed.data;
  await prisma.person.create({
    data: {
      name,
      slug: `${slugify(name)}-${Date.now().toString(36)}`,
      position: position || null,
      isMonitored,
    },
  });
  await writeAuditLog({ userId: admin.id, action: "admin.person_create", metadata: { name } });
  revalidatePath("/admin/people");
}

export async function togglePersonMonitoredAction(personId: string, isMonitored: boolean): Promise<void> {
  const admin = await requireAdmin();
  await prisma.person.update({ where: { id: personId }, data: { isMonitored } });
  await writeAuditLog({ userId: admin.id, action: "admin.person_toggle", targetId: personId });
  revalidatePath("/admin/people");
}
