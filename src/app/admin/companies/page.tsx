import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge, DemoBadge } from "@/components/ui/badge";
import { ToggleCompanyButton } from "@/components/admin/directory-row-actions";
import { QuickAddCompanyForm } from "@/components/admin/quick-add-form";

export const metadata: Metadata = { title: "Admin — Companies" };

export default async function AdminCompaniesPage() {
  const companies = await prisma.company.findMany({
    include: { industry: true, country: true },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PageHeader title="Companies" subtitle={`${companies.length} companies in the directory.`} />
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
        <Card>
          <CardContent>
            <QuickAddCompanyForm />
          </CardContent>
        </Card>
        <div className="space-y-2">
          {companies.map((c) => (
            <Card key={c.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-text-primary">{c.name}</span>
                    {c.ticker ? <span className="text-xs text-text-muted">{c.ticker}</span> : null}
                    <Badge tone={c.isMonitored ? "opportunity" : "neutral"}>
                      {c.isMonitored ? "Monitored" : "Not monitored"}
                    </Badge>
                    {c.isDemo ? <DemoBadge /> : null}
                  </div>
                  <p className="mt-1 text-xs text-text-muted">
                    {c.industry?.name}
                    {c.country ? ` · ${c.country.name}` : ""}
                  </p>
                </div>
                <ToggleCompanyButton id={c.id} isMonitored={c.isMonitored} />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
