import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export interface AuditLogInput {
  userId?: string | null;
  actorLabel?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}

/// Best-effort audit logging — never let a logging failure break the
/// request it's describing.
export async function writeAuditLog(input: AuditLogInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        actorLabel: input.actorLabel,
        action: input.action,
        targetType: input.targetType,
        targetId: input.targetId,
        metadata: input.metadata,
        ipAddress: input.ipAddress ?? null,
      },
    });
  } catch (error) {
    console.error("[audit] failed to write audit log", input.action, error);
  }
}
