import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { StoryCard } from "@/components/intelligence/story-card";
import { toStoryCard } from "@/lib/intelligence/story-card";
import { getGovernmentFeed } from "@/lib/intelligence/feed";
import { prisma } from "@/lib/db";
import Link from "next/link";

export const metadata: Metadata = { title: "Government" };

export default async function GovernmentPage() {
  const [events, organizations] = await Promise.all([
    getGovernmentFeed(30),
    prisma.organization.findMany({ where: { isMonitored: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader
        title="Government"
        subtitle="Presidency, cabinet, ministries, regulators and the institutions Impact Intelligence monitors."
      />
      <div className="mx-auto grid max-w-6xl gap-6 p-4 sm:p-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {events.length ? (
            events.map((e) => (
              <StoryCard key={e.id} story={toStoryCard(e)} href={`/dashboard/story/${e.slug}`} />
            ))
          ) : (
            <p className="text-sm text-text-muted">No government-related stories published yet.</p>
          )}
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Monitored institutions
          </h2>
          <ul className="space-y-2">
            {organizations.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/dashboard/government#${o.slug}`}
                  className="block rounded-md border border-border bg-paper-raised px-3 py-2 text-sm text-text-primary hover:border-border-strong"
                >
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
