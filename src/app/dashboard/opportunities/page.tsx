import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { OpportunityCard } from "@/components/intelligence/opportunity-card";
import { getOpportunities } from "@/lib/intelligence/feed";

export const metadata: Metadata = { title: "Opportunities" };

export default async function OpportunitiesPage() {
  const opportunities = await getOpportunities(30);

  return (
    <div>
      <PageHeader
        title="Opportunities"
        subtitle="AI-surfaced potential opportunities — always hedged, never guaranteed. Requires further validation before acting."
      />
      <div className="mx-auto grid max-w-6xl gap-4 p-4 sm:grid-cols-2 sm:p-6">
        {opportunities.length ? (
          opportunities.map((o) => (
            <OpportunityCard
              key={o.id}
              opp={{
                id: o.id,
                title: o.title,
                whyNow: o.whyNow,
                potentialEgyptianBeneficiaries: o.potentialEgyptianBeneficiaries,
                potentialInternationalPartners: o.potentialInternationalPartners,
                potentialRisks: o.potentialRisks,
                urgency: o.urgency,
                confidence: o.confidence,
                isDemo: o.isDemo,
                industryName: o.industry?.name ?? null,
                countryNames: o.countries.map((c) => c.country.name),
                eventSlug: o.intelligenceEvent?.slug ?? null,
              }}
            />
          ))
        ) : (
          <p className="text-sm text-text-muted">No opportunities published yet.</p>
        )}
      </div>
    </div>
  );
}
