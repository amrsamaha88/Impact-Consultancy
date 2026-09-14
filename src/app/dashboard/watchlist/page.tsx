import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertRuleForm } from "@/components/dashboard/alert-rule-form";
import { RemoveWatchlistButton, RemoveAlertButton } from "@/components/dashboard/watchlist-remove-buttons";
import { formatDate, timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "My Watchlist" };

export default async function WatchlistPage() {
  const user = await requireUser("/dashboard/watchlist");

  const [items, rules, recentDeliveries] = await Promise.all([
    prisma.watchlistItem.findMany({
      where: { userId: user.id },
      include: { company: true, person: true, industry: true, country: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.alertRule.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.alertDelivery.findMany({
      where: { alertRule: { userId: user.id } },
      include: { intelligenceEvent: true },
      orderBy: { deliveredAt: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div>
      <PageHeader
        title="My Watchlist"
        subtitle="Companies, people, industries and countries you're tracking — plus your alert rules."
      />
      <div className="mx-auto grid max-w-6xl gap-6 p-4 sm:p-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Watching ({items.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {items.length ? (
                items.map((item) => {
                  const entity = item.company ?? item.person ?? item.industry ?? item.country;
                  const href = item.company
                    ? `/dashboard/companies/${item.company.slug}`
                    : item.person
                      ? `/dashboard/people/${item.person.slug}`
                      : item.industry
                        ? `/dashboard/industries/${item.industry.slug}`
                        : "#";
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-border p-3"
                    >
                      <div>
                        <Link href={href} className="text-sm font-medium text-text-primary hover:underline">
                          {entity && "name" in entity ? entity.name : "Unknown"}
                        </Link>
                        <p className="text-xs text-text-muted">
                          {item.kind} · added {formatDate(item.createdAt)}
                        </p>
                      </div>
                      <RemoveWatchlistButton itemId={item.id} path="/dashboard/watchlist" />
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-text-muted">
                  Nothing on your watchlist yet — add companies or people from their pages.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent alert activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {recentDeliveries.length ? (
                recentDeliveries.map((d) => (
                  <div key={d.id} className="rounded-md border border-border p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={d.priority === "CRITICAL" || d.priority === "HIGH" ? "risk" : "gold"}>
                        {d.priority}
                      </Badge>
                      <span className="text-xs text-text-muted">{timeAgo(d.deliveredAt)}</span>
                    </div>
                    <p className="mt-1.5 text-text-primary">{d.message}</p>
                    {d.intelligenceEvent ? (
                      <Link
                        href={`/dashboard/story/${d.intelligenceEvent.slug}`}
                        className="mt-1 inline-block text-xs font-medium text-gold-600 hover:underline"
                      >
                        View story →
                      </Link>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="text-sm text-text-muted">No alerts have fired yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Create an alert</CardTitle>
            </CardHeader>
            <CardContent>
              <AlertRuleForm />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your alert rules ({rules.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {rules.length ? (
                rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-text-primary">{rule.label}</p>
                      <p className="text-xs text-text-muted">
                        {rule.kind}
                        {rule.keyword ? `: "${rule.keyword}"` : ""} · min {rule.minPriority}
                        {!rule.isActive ? " · paused" : ""}
                      </p>
                    </div>
                    <RemoveAlertButton ruleId={rule.id} />
                  </div>
                ))
              ) : (
                <p className="text-sm text-text-muted">No alert rules yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
