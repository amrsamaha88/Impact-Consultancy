import { prisma } from "@/lib/db";
import type { SessionUser } from "@/lib/auth/session";
import { getPersonalizedFeed, type FeedEvent } from "@/lib/intelligence/feed";
import { formatDate } from "@/lib/utils";

/// Builds the "SILA Intelligence — Egypt Business Brief" email (§14).
/// Used both by the actual email send (lib/email/send.ts) and by the
/// in-app Reports page "generate now" action — one template, one code
/// path, so what you see in Reports is exactly what goes out by email.
export interface DailyBriefResult {
  subject: string;
  html: string;
  eventCount: number;
}

function section(title: string, events: FeedEvent[]): string {
  if (events.length === 0) return "";
  const rows = events
    .map(
      (e) => `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid #e6e6e6;">
          <div style="font-size:12px;color:#8a8a8a;margin-bottom:4px;">
            ${formatDate(e.eventDate)}${e.primaryIndustry ? " · " + escapeHtml(e.primaryIndustry.name) : ""}
          </div>
          <div style="font-size:16px;font-weight:600;color:#262626;margin-bottom:4px;">
            ${escapeHtml(e.headline)}
          </div>
          ${e.dek ? `<div style="font-size:14px;color:#4d4d4d;margin-bottom:6px;">${escapeHtml(e.dek)}</div>` : ""}
          ${
            e.bottomLine
              ? `<div style="font-size:14px;color:#262626;font-weight:500;">${escapeHtml(e.bottomLine)}</div>`
              : ""
          }
          ${
            e.impactScore
              ? `<div style="font-size:12px;color:#b8860b;margin-top:6px;">Egypt Impact Score: ${e.impactScore.egyptImpactScore}/10</div>`
              : ""
          }
        </td>
      </tr>`
    )
    .join("");

  return `
    <tr><td style="padding:24px 0 8px;font-size:13px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;color:#b8860b;">${title}</td></tr>
    ${rows}
  `;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function buildDailyBrief(user: SessionUser): Promise<DailyBriefResult> {
  const feed = await getPersonalizedFeed(user, 20);
  const top5 = feed.slice(0, 5);
  const egypt = feed.filter((e) => e.isEgyptRelated).slice(0, 5);
  const global = feed.filter((e) => e.datelineCountryId && !e.isEgyptRelated).slice(0, 5);
  const government = feed.filter((e) => e.isGovernmentRelated).slice(0, 5);
  const markets = feed.filter((e) => e.isMarketRelated).slice(0, 5);

  const name = user.profile?.name ?? "there";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const emailSub = await prisma.emailSubscription.findUnique({ where: { userId: user.id } });
  const unsubscribeUrl = emailSub
    ? `${appUrl}/api/email/unsubscribe?token=${emailSub.unsubscribeToken}`
    : `${appUrl}/dashboard/settings`;

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f5f5f5;font-family:Cambria,Georgia,'Times New Roman',serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;">
            <tr>
              <td style="background:#0d0d0d;padding:28px 32px;">
                <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                  <td style="vertical-align:middle;">
                    <img src="${appUrl}/brand/sila-logo-mark.png" width="98" height="67" alt="SILA" style="display:block;">
                  </td>
                  <td style="vertical-align:middle;padding-left:8px;font-size:20px;font-weight:400;color:#ffffff;">Intelligence</td>
                </tr></table>
                <div style="font-size:13px;color:#b3b3b3;margin-top:8px;">Egypt Business Brief — ${formatDate(new Date())}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px 8px;font-size:15px;color:#262626;">
                Good morning, ${escapeHtml(name)}. Here's what matters for Egypt today.
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 24px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  ${section("Top 5 developments", top5)}
                  ${section("Egypt", egypt)}
                  ${section("Global → Egypt", global)}
                  ${section("Government & politics", government)}
                  ${section("Markets", markets)}
                </table>
              </td>
            </tr>
            <tr>
              <td style="background:#f5f5f5;padding:20px 32px;font-size:12px;color:#8a8a8a;">
                You're receiving this because you're subscribed to the SILA Intelligence daily brief.
                <a href="${unsubscribeUrl}" style="color:#8a8a8a;">Unsubscribe</a> or manage preferences in Settings.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    subject: `SILA Intelligence — Egypt Business Brief, ${formatDate(new Date())}`,
    html,
    eventCount: feed.length,
  };
}

export async function saveDailyBriefAsReport(user: SessionUser): Promise<{ id: string }> {
  const brief = await buildDailyBrief(user);
  const report = await prisma.report.create({
    data: {
      userId: user.id,
      type: "DAILY_BRIEF",
      title: brief.subject,
      contentHtml: brief.html,
      periodStart: new Date(new Date().setHours(0, 0, 0, 0)),
      periodEnd: new Date(),
    },
  });
  return { id: report.id };
}
