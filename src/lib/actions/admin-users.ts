"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { writeAuditLog } from "@/lib/audit";

export async function toggleUserActiveAction(userId: string, isActive: boolean): Promise<void> {
  const admin = await requireAdmin();
  if (userId === admin.id && !isActive) return; // can't deactivate yourself
  await prisma.user.update({ where: { id: userId }, data: { isActive } });
  await writeAuditLog({
    userId: admin.id,
    action: "admin.user_toggle_active",
    targetId: userId,
    metadata: { isActive },
  });
  revalidatePath("/admin/users");
}

export async function setUserRoleAction(userId: string, role: "USER" | "ADMIN"): Promise<void> {
  const admin = await requireAdmin();
  if (userId === admin.id && role === "USER") return; // can't demote yourself
  await prisma.user.update({ where: { id: userId }, data: { role } });
  await writeAuditLog({
    userId: admin.id,
    action: "admin.user_set_role",
    targetId: userId,
    metadata: { role },
  });
  revalidatePath("/admin/users");
}
