import { prisma } from "@/lib/db";
import { ResendProvider } from "./resend-provider";
import { ConsoleEmailProvider } from "./console-provider";
import type { EmailProvider } from "./provider";
import { buildDailyBrief } from "./dailyBrief";
import type { SessionUser } from "@/lib/auth/session";
import type { EmailType } from "@prisma/client";

let cachedProvider: EmailProvider | null = null;

export function getEmailProvider(): EmailProvider {
  if (cachedProvider) return cachedProvider;
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY;
  const from = process.env.EMAIL_FROM_ADDRESS ?? "Impact Intelligence <brief@impact-intelligence.example>";
  cachedProvider = apiKey ? new ResendProvider(apiKey, from) : new ConsoleEmailProvider();
  return cachedProvider;
}

async function logEmail(params: {
  userId: string;
  type: EmailType;
  subject: string;
  provider: string;
  providerMessageId?: string;
  ok: boolean;
  error?: string;
}) {
  await prisma.emailLog.create({
    data: {
      userId: params.userId,
      type: params.type,
      subject: params.subject,
      provider: params.provider,
      providerMessageId: params.providerMessageId,
      status: params.ok ? "SENT" : "FAILED",
      error: params.error,
    },
  });
}

/// Builds and sends one user's daily brief, logging the attempt either
/// way. Used by the daily-email cron route; also reusable for a manual
/// "send test email" admin action later.
export async function sendDailyBriefEmail(user: SessionUser): Promise<boolean> {
  const provider = getEmailProvider();
  const brief = await buildDailyBrief(user);
  const result = await provider.send({ to: user.email, subject: brief.subject, html: brief.html });

  await logEmail({
    userId: user.id,
    type: "DAILY_BRIEF",
    subject: brief.subject,
    provider: provider.name,
    providerMessageId: result.providerMessageId,
    ok: result.ok,
    error: result.error,
  });

  if (result.ok) {
    await prisma.emailSubscription.updateMany({
      where: { userId: user.id },
      data: { lastSentAt: new Date() },
    });
    await prisma.report.create({
      data: {
        userId: user.id,
        type: "DAILY_BRIEF",
        title: brief.subject,
        contentHtml: brief.html,
        periodStart: new Date(new Date().setHours(0, 0, 0, 0)),
        periodEnd: new Date(),
      },
    });
  }

  return result.ok;
}

export async function sendAlertEmail(params: {
  userId: string;
  email: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  const provider = getEmailProvider();
  const html = `<div style="font-family:sans-serif;padding:24px;"><h2>${escapeHtml(params.subject)}</h2><p>${escapeHtml(params.message)}</p></div>`;
  const result = await provider.send({ to: params.email, subject: params.subject, html });
  await logEmail({
    userId: params.userId,
    type: "ALERT",
    subject: params.subject,
    provider: provider.name,
    providerMessageId: result.providerMessageId,
    ok: result.ok,
    error: result.error,
  });
  return result.ok;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
