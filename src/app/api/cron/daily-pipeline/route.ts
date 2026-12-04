import { NextResponse } from "next/server";
import { isAuthorizedCronRequest } from "@/lib/cron";
import { runPipeline } from "@/lib/pipeline/run";
import { rateLimit, RATE_LIMITS } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const maxDuration = 60;

/// Scheduled entry point for the intelligence pipeline (§10). Configure
/// your scheduler (Vercel Cron, GitHub Actions, etc.) to hit this with
/// `Authorization: Bearer $CRON_SECRET` — see DEPLOYMENT.md.
export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(
    "cron:daily-pipeline",
    RATE_LIMITS.cronPipeline.limit,
    RATE_LIMITS.cronPipeline.windowMs
  );
  if (!rl.allowed) {
    return NextResponse.json({ error: "Already ran recently" }, { status: 429 });
  }

  const summary = await runPipeline({ actorLabel: "cron" });
  return NextResponse.json({ ok: true, summary });
}
