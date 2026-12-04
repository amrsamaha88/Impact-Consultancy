"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards";
import { runPipeline } from "@/lib/pipeline/run";
import { writeAuditLog } from "@/lib/audit";

export async function runPipelineNowAction(): Promise<{ summary: Awaited<ReturnType<typeof runPipeline>> }> {
  const admin = await requireAdmin();
  const summary = await runPipeline({ actorLabel: `admin:${admin.email}` });
  await writeAuditLog({ userId: admin.id, action: "admin.pipeline_run", metadata: { ...summary } });
  revalidatePath("/admin/pipeline");
  revalidatePath("/admin/stories");
  revalidatePath("/admin");
  return { summary };
}
