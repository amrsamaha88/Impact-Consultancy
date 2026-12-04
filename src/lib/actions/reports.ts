"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/guards";
import { saveDailyBriefAsReport } from "@/lib/email/dailyBrief";
import { writeAuditLog } from "@/lib/audit";

export async function generateReportAction(): Promise<void> {
  const user = await requireUser();
  await saveDailyBriefAsReport(user);
  await writeAuditLog({ userId: user.id, action: "report.generate" });
  revalidatePath("/dashboard/reports");
}
