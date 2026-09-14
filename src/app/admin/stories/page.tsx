import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/page-header";
import { StoryReviewCard } from "@/components/admin/story-review-card";

export const metadata: Metadata = { title: "Admin — Story review" };

export default async function AdminStoriesPage() {
  const [pending, recent] = await Promise.all([
    prisma.intelligenceEvent.findMany({
      where: { status: "PENDING_REVIEW" },
      include: { impactScore: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.intelligenceEvent.findMany({
      where: { status: { in: ["PUBLISHED", "REJECTED"] } },
      include: { impactScore: true },
      orderBy: { updatedAt: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div>
      <PageHeader
        title="Story review"
        subtitle={`${pending.length} stories waiting for review (§40 quality gate).`}
      />
      <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Pending review
          </h2>
          <div className="space-y-4">
            {pending.length ? (
              pending.map((s) => (
                <StoryReviewCard
                  key={s.id}
                  story={{
                    id: s.id,
                    slug: s.slug,
                    headline: s.headline,
                    dek: s.dek,
                    whatHappened: s.whatHappened,
                    whyItMatters: s.whyItMatters,
                    egyptImpact: s.egyptImpact,
                    businessImpact: s.businessImpact,
                    bottomLine: s.bottomLine,
                    status: s.status,
                    sourceCount: s.sourceCount,
                    egyptImpactScore: s.impactScore?.egyptImpactScore ?? null,
                    rejectionReason: s.rejectionReason,
                  }}
                />
              ))
            ) : (
              <p className="text-sm text-text-muted">Nothing waiting — the queue is clear.</p>
            )}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-secondary">
            Recently reviewed
          </h2>
          <div className="space-y-4">
            {recent.map((s) => (
              <StoryReviewCard
                key={s.id}
                story={{
                  id: s.id,
                  slug: s.slug,
                  headline: s.headline,
                  dek: s.dek,
                  whatHappened: s.whatHappened,
                  whyItMatters: s.whyItMatters,
                  egyptImpact: s.egyptImpact,
                  businessImpact: s.businessImpact,
                  bottomLine: s.bottomLine,
                  status: s.status,
                  sourceCount: s.sourceCount,
                  egyptImpactScore: s.impactScore?.egyptImpactScore ?? null,
                  rejectionReason: s.rejectionReason,
                }}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
