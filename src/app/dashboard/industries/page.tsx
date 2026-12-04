import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { title: "Industries" };

export default async function IndustriesPage() {
  const industries = await prisma.industry.findMany({
    where: { parentId: null },
    include: {
      children: true,
      _count: { select: { primaryEvents: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PageHeader title="Industries" subtitle="Browse intelligence by sector." />
      <div className="mx-auto grid max-w-6xl gap-4 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
        {industries.map((i) => (
          <Link key={i.id} href={`/dashboard/industries/${i.slug}`}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent>
                <h3 className="font-display text-base font-semibold text-text-primary">{i.name}</h3>
                <p className="mt-1 text-xs text-text-muted">
                  {i._count.primaryEvents} stor{i._count.primaryEvents === 1 ? "y" : "ies"}
                  {i.children.length ? ` · ${i.children.length} sub-sectors` : ""}
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
