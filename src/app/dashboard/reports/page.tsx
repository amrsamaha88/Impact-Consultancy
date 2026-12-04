import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/guards";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { generateReportAction } from "@/lib/actions/reports";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage() {
  const user = await requireUser("/dashboard/reports");
  const reports = await prisma.report.findMany({
    where: { userId: user.id },
    orderBy: { generatedAt: "desc" },
    take: 20,
  });

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Your generated Egypt Business Briefs — the same content sent by email."
        actions={
          <form action={generateReportAction}>
            <Button type="submit" size="sm">
              Generate my brief now
            </Button>
          </form>
        }
      />
      <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
        {reports.length ? (
          reports.map((r) => (
            <Card key={r.id}>
              <CardContent>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-medium text-text-primary">{r.title}</p>
                    <p className="text-xs text-text-muted">
                      {r.type.replace(/_/g, " ")} · {formatDateTime(r.generatedAt)}
                    </p>
                  </div>
                </div>
                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-medium text-gold-600">
                    Preview
                  </summary>
                  <div className="mt-3 max-h-96 overflow-y-auto rounded-md border border-border">
                    <iframe
                      title={r.title}
                      srcDoc={r.contentHtml}
                      className="h-96 w-full"
                      sandbox=""
                    />
                  </div>
                </details>
              </CardContent>
            </Card>
          ))
        ) : (
          <p className="text-sm text-text-muted">
            No reports yet — click &quot;Generate my brief now&quot; to create your first one.
          </p>
        )}
      </div>
    </div>
  );
}
