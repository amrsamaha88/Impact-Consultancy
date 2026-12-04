"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { writeAuditLog } from "@/lib/audit";
import type { WatchlistKind } from "@prisma/client";

export interface ToggleWatchlistParams {
  kind: WatchlistKind;
  entityId: string;
  /// The path to revalidate after toggling (the detail page the button
  /// lives on), so the UI reflects the new state immediately.
  path: string;
}

const KIND_FIELD: Record<WatchlistKind, "companyId" | "personId" | "industryId" | "countryId"> = {
  COMPANY: "companyId",
  PERSON: "personId",
  INDUSTRY: "industryId",
  COUNTRY: "countryId",
};

/// Adds or removes a single entity from the current user's watchlist.
/// Used from company/person/industry detail pages and the Watchlist
/// page itself — one action, one code path.
export async function toggleWatchlistAction(params: ToggleWatchlistParams): Promise<{ watching: boolean }> {
  const user = await requireUser();
  const field = KIND_FIELD[params.kind];

  const existing = await prisma.watchlistItem.findFirst({
    where: { userId: user.id, kind: params.kind, [field]: params.entityId },
  });

  if (existing) {
    await prisma.watchlistItem.delete({ where: { id: existing.id } });
    await writeAuditLog({
      userId: user.id,
      action: "watchlist.remove",
      targetType: params.kind,
      targetId: params.entityId,
    });
    revalidatePath(params.path);
    return { watching: false };
  }

  await prisma.watchlistItem.create({
    data: { userId: user.id, kind: params.kind, [field]: params.entityId },
  });
  await writeAuditLog({
    userId: user.id,
    action: "watchlist.add",
    targetType: params.kind,
    targetId: params.entityId,
  });
  revalidatePath(params.path);
  return { watching: true };
}

export async function removeWatchlistItemAction(itemId: string, path: string): Promise<void> {
  const user = await requireUser();
  await prisma.watchlistItem.deleteMany({ where: { id: itemId, userId: user.id } });
  await writeAuditLog({ userId: user.id, action: "watchlist.remove", targetId: itemId });
  revalidatePath(path);
}
