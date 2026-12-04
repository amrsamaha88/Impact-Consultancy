import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { StoryCard } from "@/components/intelligence/story-card";
import { toStoryCard } from "@/lib/intelligence/story-card";
import { getWorldToEgyptFeed } from "@/lib/intelligence/feed";

export const metadata: Metadata = { title: "World → Egypt" };

export default async function WorldToEgyptPage() {
  const events = await getWorldToEgyptFeed(30);
  return (
    <div>
      <PageHeader
        title="World → Egypt"
        subtitle="Global and regional developments, filtered for their Egypt angle."
      />
      <div className="mx-auto max-w-4xl space-y-3 p-4 sm:p-6">
        {events.length ? (
          events.map((e) => (
            <StoryCard key={e.id} story={toStoryCard(e)} href={`/dashboard/story/${e.slug}`} />
          ))
        ) : (
          <p className="text-sm text-text-muted">No global-to-Egypt stories published yet.</p>
        )}
      </div>
    </div>
  );
}
