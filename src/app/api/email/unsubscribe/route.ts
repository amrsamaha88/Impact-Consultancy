import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

function page(title: string, body: string): Response {
  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>
      <style>body{font-family:system-ui,sans-serif;background:#f6f7f9;padding:64px 16px;text-align:center;color:#0f1729}
      .card{max-width:480px;margin:0 auto;background:#fff;border-radius:8px;padding:32px;box-shadow:0 1px 3px rgba(0,0,0,.08)}
      a{color:#b8862e}</style></head>
      <body><div class="card"><h1 style="font-size:20px;">${title}</h1><p>${body}</p>
      <p><a href="/">Return to Impact Intelligence</a></p></div></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

/// One-click unsubscribe link from every email footer (§14, §31). No
/// auth required — the token itself is the credential, standard
/// practice for unsubscribe links.
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) return page("Invalid link", "This unsubscribe link is missing its token.");

  const subscription = await prisma.emailSubscription.findUnique({ where: { unsubscribeToken: token } });
  if (!subscription) return page("Invalid link", "This unsubscribe link is no longer valid.");

  await prisma.emailSubscription.update({
    where: { id: subscription.id },
    data: { isDailyBriefEnabled: false, isAlertEmailEnabled: false },
  });
  await writeAuditLog({ userId: subscription.userId, action: "email.unsubscribe" });

  return page(
    "You're unsubscribed",
    "You won't receive the daily brief or alert emails anymore. You can re-enable them anytime from Settings."
  );
}
