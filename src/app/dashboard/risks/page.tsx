import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { RiskCard } from "@/components/intelligence/risk-card";
import { getRisks } from "@/lib/intelligence/feed";

export const metadata: Metadata = { title: "Risks" };

export default async function RisksPage() {
  const risks = await getRisks(30);

  return (
    <div>
      <PageHeader
        title="Risks"
        subtitle="Political, currency, commodity, regulatory and market risk — with what to monitor next."
      />
      <div className="mx-auto grid max-w-6xl gap-4 p-4 sm:grid-cols-2 sm:p-6">
        {risks.length ? (
          risks.map((r) => (
            <RiskCard
              key={r.id}
              risk={{
                id: r.id,
                title: r.title,
                category: r.category,
                level: r.level,
                probability: r.probability,
                potentialImpact: r.potentialImpact,
                whyItMatters: r.whyItMatters,
                whatToMonitorNext: r.whatToMonitorNext,
                isDemo: r.isDemo,
                industryNames: r.industries.map((i) => i.industry.name),
                companyNames: r.companies.map((c) => c.company.name),
                eventSlug: r.intelligenceEvent?.slug ?? null,
              }}
            />
          ))
        ) : (
          <p className="text-sm text-text-muted">No risks published yet.</p>
        )}
      </div>
    </div>
  );
}
