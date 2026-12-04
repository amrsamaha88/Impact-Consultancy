import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAuthorizedCronRequest } from "@/lib/cron";
import { sendDailyBriefEmail } from "@/lib/email";

export const runtime = "nodejs";
export const maxDuration = 60;

/// Sends the daily brief to every subscribed, active user. Configure
/// your scheduler to hit this once a day with
/// `Authorization: Bearer $CRON_SECRET` — see DEPLOYMENT.md. (Per-user
/// send-hour/timezone targeting is a Phase 2 refinement — see
/// ROADMAP.md; this sends to everyone eligible on each run.)
export async function GET(request: Request) {
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    where: {
      isActive: true,
      emailSubscription: { isDailyBriefEnabled: true },
    },
    include: { profile: true },
  });

  let sent = 0;
  let failed = 0;
  for (const user of users) {
    const ok = await sendDailyBriefEmail(user);
    if (ok) sent++;
    else failed++;
  }

  return NextResponse.json({ ok: true, totalEligible: users.length, sent, failed });
}
