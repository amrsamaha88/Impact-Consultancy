import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { TogglePersonButton } from "@/components/admin/directory-row-actions";
import { QuickAddPersonForm } from "@/components/admin/quick-add-form";

export const metadata: Metadata = { title: "Admin — People" };

export default async function AdminPeoplePage() {
  const people = await prisma.person.findMany({
    include: { organization: true, company: true },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PageHeader title="People" subtitle={`${people.length} people tracked.`} />
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
        <Card>
          <CardContent>
            <QuickAddPersonForm />
          </CardContent>
        </Card>
        <div className="space-y-2">
          {people.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-text-primary">{p.name}</span>
                    <Badge tone={p.isMonitored ? "opportunity" : "neutral"}>
                      {p.isMonitored ? "Monitored" : "Not monitored"}
                    </Badge>
                    {p.isDemo ? <DemoBadge /> : null}
                  </div>
                  <p className="mt-1 text-xs text-text-muted">
                    {p.position}
                    {p.organization ? ` — ${p.organization.name}` : p.company ? ` — ${p.company.name}` : ""}
                  </p>
                </div>
                <TogglePersonButton id={p.id} isMonitored={p.isMonitored} />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
