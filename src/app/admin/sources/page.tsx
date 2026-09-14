import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge, SourceTypeBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SourceRowActions } from "@/components/admin/source-row-actions";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Sources" };

export default async function AdminSourcesPage() {
  const sources = await prisma.source.findMany({ orderBy: [{ isActive: "desc" }, { priority: "asc" }] });

  return (
    <div>
      <PageHeader
        title="Sources"
        subtitle={`${sources.length} sources in the directory.`}
        actions={<ButtonLink href="/admin/sources/new">Add source</ButtonLink>}
      />
      <div className="mx-auto max-w-6xl space-y-3 p-4 sm:p-6">
        {sources.map((s) => (
          <Card key={s.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/sources/${s.id}`}
                    className="font-medium text-text-primary hover:underline"
                  >
                    {s.name}
                  </Link>
                  <SourceTypeBadge type={s.sourceType} />
                  <Badge tone={s.isActive ? "opportunity" : "neutral"}>
                    {s.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-text-muted">
                  {s.kind.replace(/_/g, " ")} · credibility {s.credibilityScore} · {s.ingestMethod}
                  {s.lastCheckedAt ? ` · last checked ${timeAgo(s.lastCheckedAt)}` : " · never checked"}
                </p>
              </div>
              <SourceRowActions sourceId={s.id} isActive={s.isActive} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
