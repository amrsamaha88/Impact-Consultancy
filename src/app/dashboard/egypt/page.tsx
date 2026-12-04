import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { StoryCard } from "@/components/intelligence/story-card";
import { toStoryCard } from "@/lib/intelligence/story-card";
import { getEgyptFeed } from "@/lib/intelligence/feed";

export const metadata: Metadata = { title: "Egypt" };

export default async function EgyptFeedPage() {
  const events = await getEgyptFeed(30);
  return (
    <div>
      <PageHeader title="Egypt" subtitle="Everything happening inside Egypt, source-attributed." />
      <div className="mx-auto max-w-4xl space-y-3 p-4 sm:p-6">
        {events.length ? (
          events.map((e) => (
            <StoryCard key={e.id} story={toStoryCard(e)} href={`/dashboard/story/${e.slug}`} />
          ))
        ) : (
          <p className="text-sm text-text-muted">No Egypt-related stories published yet.</p>
        )}
      </div>
    </div>
  );
}
