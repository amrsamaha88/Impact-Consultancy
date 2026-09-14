import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { PageHeader } from "@/components/dashboard/page-header";
import { WatchlistToggleButton } from "@/components/dashboard/watchlist-toggle-button";
import { StoryCard } from "@/components/intelligence/story-card";
import { toStoryCard } from "@/lib/intelligence/story-card";
import { DemoBadge } from "@/components/ui/badge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const person = await prisma.person.findUnique({ where: { slug }, select: { name: true } });
  return { title: person?.name ?? "Person" };
}

export default async function PersonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, person] = await Promise.all([
    requireUser(),
    prisma.person.findUnique({
      where: { slug },
      include: { organization: true, company: true, country: true },
    }),
  ]);
  if (!person) notFound();

  const [watching, events] = await Promise.all([
    prisma.watchlistItem.findFirst({ where: { userId: user.id, kind: "PERSON", personId: person.id } }),
    prisma.intelligenceEvent.findMany({
      where: { status: "PUBLISHED", eventEntities: { some: { kind: "PERSON", personId: person.id } } },
      include: { impactScore: true, primaryIndustry: true },
      orderBy: { eventDate: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div>
      <PageHeader
        title={person.name}
        subtitle={[person.position, person.organization?.name ?? person.company?.name]
          .filter(Boolean)
          .join(" — ")}
        actions={
          <WatchlistToggleButton
            kind="PERSON"
            entityId={person.id}
            path={`/dashboard/people/${slug}`}
            initialWatching={Boolean(watching)}
          />
        }
      />
      <div className="mx-auto max-w-4xl space-y-3 p-4 sm:p-6">
        {person.isDemo ? <DemoBadge /> : null}
        <h2 className="mt-4 text-sm font-semibold uppercase tracking-wide text-text-secondary">
          Recent developments
        </h2>
        {events.length ? (
          events.map((e) => (
            <StoryCard key={e.id} story={toStoryCard(e)} href={`/dashboard/story/${e.slug}`} />
          ))
        ) : (
          <p className="text-sm text-text-muted">No linked stories yet.</p>
        )}
      </div>
    </div>
  );
}
