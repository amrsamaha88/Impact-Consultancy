import Link from "next/link";
import { Card } from "@/components/ui/card";
import { ImpactScoreBadge, Badge, DemoBadge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { StoryCardData } from "@/lib/intelligence/story-card";

export function StoryCard({ story, href }: { story: StoryCardData; href: string }) {
  return (
    <Card className="group transition-shadow hover:shadow-md">
      <Link href={href} className="block p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-text-muted">
              <span>{formatDate(story.eventDate)}</span>
              {story.primaryIndustryName ? (
                <>
                  <span aria-hidden>·</span>
                  <span>{story.primaryIndustryName}</span>
                </>
              ) : null}
              <span aria-hidden>·</span>
              <span>
                {story.sourceCount} source{story.sourceCount === 1 ? "" : "s"}
                {story.primarySourceCount > 0 ? " · primary-sourced" : ""}
              </span>
              {story.isDemo ? <DemoBadge /> : null}
            </div>
            <h3 className="font-display text-lg font-semibold leading-snug text-text-primary group-hover:text-gold-600">
              {story.headline}
            </h3>
            {story.dek ? (
              <p className="mt-1 text-sm text-text-secondary line-clamp-2">{story.dek}</p>
            ) : null}
            {story.bottomLine ? (
              <p className="mt-3 text-sm font-medium text-text-primary line-clamp-2">
                {story.bottomLine}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {story.hasOpportunity ? <Badge tone="opportunity">Opportunity</Badge> : null}
              {story.hasRisk ? <Badge tone="risk">Risk</Badge> : null}
            </div>
          </div>
          {story.egyptImpactScore != null ? (
            <ImpactScoreBadge score={story.egyptImpactScore} />
          ) : null}
        </div>
      </Link>
    </Card>
  );
}
