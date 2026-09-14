import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { UrgencyBadge, DemoBadge } from "@/components/ui/badge";

export interface OpportunityCardData {
  id: string;
  title: string;
  whyNow: string;
  potentialEgyptianBeneficiaries: string;
  potentialInternationalPartners: string | null;
  potentialRisks: string;
  urgency: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  confidence: number;
  isDemo: boolean;
  industryName: string | null;
  countryNames: string[];
  eventSlug: string | null;
}

export function OpportunityCard({ opp }: { opp: OpportunityCardData }) {
  return (
    <Card>
      <CardContent>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-text-primary">{opp.title}</h3>
          <UrgencyBadge level={opp.urgency} />
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
          {opp.industryName ? <span>{opp.industryName}</span> : null}
          {opp.countryNames.length ? (
            <>
              <span aria-hidden>·</span>
              <span>{opp.countryNames.join(", ")}</span>
            </>
          ) : null}
          <span aria-hidden>·</span>
          <span>Confidence {opp.confidence}%</span>
          {opp.isDemo ? <DemoBadge /> : null}
        </div>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="font-medium text-text-primary">Why now</dt>
            <dd className="text-text-secondary">{opp.whyNow}</dd>
          </div>
          <div>
            <dt className="font-medium text-text-primary">Potential Egyptian beneficiaries</dt>
            <dd className="text-text-secondary">{opp.potentialEgyptianBeneficiaries}</dd>
          </div>
          {opp.potentialInternationalPartners ? (
            <div>
              <dt className="font-medium text-text-primary">Potential international partners</dt>
              <dd className="text-text-secondary">{opp.potentialInternationalPartners}</dd>
            </div>
          ) : null}
          <div>
            <dt className="font-medium text-text-primary">Potential risks</dt>
            <dd className="text-text-secondary">{opp.potentialRisks}</dd>
          </div>
        </dl>
        {opp.eventSlug ? (
          <Link
            href={`/dashboard/story/${opp.eventSlug}`}
            className="mt-3 inline-block text-sm font-medium text-gold-600 hover:underline"
          >
            View source story →
          </Link>
        ) : null}
      </CardContent>
    </Card>
  );
}
