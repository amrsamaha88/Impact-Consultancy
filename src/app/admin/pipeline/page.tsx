import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RunPipelineButton } from "@/components/admin/run-pipeline-button";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Pipeline & AI jobs" };

export default async function AdminPipelinePage() {
  const [aiRuns, fetchLogs] = await Promise.all([
    prisma.aIRun.findMany({ orderBy: { startedAt: "desc" }, take: 30 }),
    prisma.sourceFetchLog.findMany({
      orderBy: { startedAt: "desc" },
      take: 20,
      include: { source: true },
    }),
  ]);

  return (
    <div>
      <PageHeader
        title="Pipeline & AI jobs"
        subtitle="Ingestion, analysis and cost tracking (§34/§40)."
        actions={<RunPipelineButton />}
      />
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent AI runs</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-text-muted">
                  <th className="py-2 pr-4">Kind</th>
                  <th className="py-2 pr-4">Model</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Tokens</th>
                  <th className="py-2 pr-4">Cost</th>
                  <th className="py-2 pr-4">Latency</th>
                  <th className="py-2">When</th>
                </tr>
              </thead>
              <tbody>
                {aiRuns.map((r) => (
                  <tr key={r.id} className="border-b border-border/60">
                    <td className="py-2 pr-4">{r.kind.replace(/_/g, " ")}</td>
                    <td className="py-2 pr-4 text-text-secondary">{r.model}</td>
                    <td className="py-2 pr-4">
                      <Badge tone={r.status === "SUCCEEDED" ? "opportunity" : r.status === "FAILED" ? "risk" : "gold"}>
                        {r.status}
                      </Badge>
                    </td>
                    <td className="py-2 pr-4 text-text-secondary">
                      {r.inputTokens != null ? `${r.inputTokens}→${r.outputTokens}` : "—"}
                    </td>
                    <td className="py-2 pr-4 text-text-secondary">
                      {r.costUsd != null ? `$${Number(r.costUsd).toFixed(4)}` : "—"}
                    </td>
                    <td className="py-2 pr-4 text-text-secondary">
                      {r.latencyMs != null ? `${r.latencyMs}ms` : "—"}
                    </td>
                    <td className="py-2 text-text-muted">{timeAgo(r.startedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Source ingestion log</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase text-text-muted">
                  <th className="py-2 pr-4">Source</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Found / New</th>
                  <th className="py-2 pr-4">Error</th>
                  <th className="py-2">When</th>
                </tr>
              </thead>
              <tbody>
                {fetchLogs.map((log) => (
                  <tr key={log.id} className="border-b border-border/60">
                    <td className="py-2 pr-4">{log.source.name}</td>
                    <td className="py-2 pr-4">
                      <Badge tone={log.status === "SUCCEEDED" ? "opportunity" : log.status === "FAILED" ? "risk" : "gold"}>
                        {log.status}
                      </Badge>
                    </td>
                    <td className="py-2 pr-4 text-text-secondary">
                      {log.itemsFound} / {log.itemsNew}
                    </td>
                    <td className="py-2 pr-4 text-risk-600">{log.errorMessage ?? ""}</td>
                    <td className="py-2 text-text-muted">{timeAgo(log.startedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
