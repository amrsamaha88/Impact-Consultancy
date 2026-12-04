import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SourceForm } from "@/components/admin/source-form";
import { Badge } from "@/components/ui/badge";
import { timeAgo } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const source = await prisma.source.findUnique({ where: { id }, select: { name: true } });
  return { title: source?.name ?? "Source" };
}

export default async function EditSourcePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const source = await prisma.source.findUnique({ where: { id } });
  if (!source) notFound();

  const logs = await prisma.sourceFetchLog.findMany({
    where: { sourceId: id },
    orderBy: { startedAt: "desc" },
    take: 10,
  });

  return (
    <div>
      <PageHeader title={source.name} subtitle="Edit source details." />
      <div className="mx-auto max-w-2xl space-y-6 p-4 sm:p-6">
        <Card>
          <CardContent>
            <SourceForm source={source} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fetch history</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {logs.length ? (
              logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Badge tone={log.status === "SUCCEEDED" ? "opportunity" : "risk"}>
                      {log.status}
                    </Badge>
                    <span className="text-text-secondary">
                      {log.itemsFound} found / {log.itemsNew} new
                    </span>
                  </div>
                  <span className="text-text-muted">{timeAgo(log.startedAt)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-text-muted">No fetch history yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
