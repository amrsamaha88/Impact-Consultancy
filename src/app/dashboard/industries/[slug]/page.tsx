import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { StoryCard } from "@/components/intelligence/story-card";
import { toStoryCard } from "@/lib/intelligence/story-card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const industry = await prisma.industry.findUnique({ where: { slug }, select: { name: true } });
  return { title: industry?.name ?? "Industry" };
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = await prisma.industry.findUnique({
    where: { slug },
    include: { children: true },
  });
  if (!industry) notFound();

  const industryIds = [industry.id, ...industry.children.map((c) => c.id)];
  const events = await prisma.intelligenceEvent.findMany({
    where: { status: "PUBLISHED", primaryIndustryId: { in: industryIds } },
    include: { impactScore: true, primaryIndustry: true },
    orderBy: { eventDate: "desc" },
    take: 30,
  });

  return (
    <div>
      <PageHeader
        title={industry.name}
        subtitle={
          industry.children.length
            ? `Includes ${industry.children.map((c) => c.name).join(", ")}`
            : undefined
        }
      />
      <div className="mx-auto max-w-4xl space-y-3 p-4 sm:p-6">
        {events.length ? (
          events.map((e) => (
            <StoryCard key={e.id} story={toStoryCard(e)} href={`/dashboard/story/${e.slug}`} />
          ))
        ) : (
          <p className="text-sm text-text-muted">No stories in this sector yet.</p>
        )}
      </div>
    </div>
  );
}
