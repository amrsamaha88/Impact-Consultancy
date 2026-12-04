import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { RiskLevelBadge, DemoBadge, Badge } from "@/components/ui/badge";

export interface RiskCardData {
  id: string;
  title: string;
  category: string;
  level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  probability: number | null;
  potentialImpact: string;
  whyItMatters: string;
  whatToMonitorNext: string;
  isDemo: boolean;
  industryNames: string[];
  companyNames: string[];
  eventSlug: string | null;
}

export function RiskCard({ risk }: { risk: RiskCardData }) {
  return (
    <Card>
      <CardContent>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base font-semibold text-text-primary">{risk.title}</h3>
          <RiskLevelBadge level={risk.level} />
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
          <Badge tone="neutral">{risk.category.replace(/_/g, " ")}</Badge>
          {risk.probability != null ? <span>Probability {risk.probability}%</span> : null}
          {risk.industryNames.length ? <span>{risk.industryNames.join(", ")}</span> : null}
          {risk.isDemo ? <DemoBadge /> : null}
        </div>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="font-medium text-text-primary">Why it matters</dt>
            <dd className="text-text-secondary">{risk.whyItMatters}</dd>
          </div>
          <div>
            <dt className="font-medium text-text-primary">Potential impact</dt>
            <dd className="text-text-secondary">{risk.potentialImpact}</dd>
          </div>
          <div>
            <dt className="font-medium text-text-primary">What to monitor next</dt>
            <dd className="text-text-secondary">{risk.whatToMonitorNext}</dd>
          </div>
        </dl>
        {risk.eventSlug ? (
          <Link
            href={`/dashboard/story/${risk.eventSlug}`}
            className="mt-3 inline-block text-sm font-medium text-gold-600 hover:underline"
          >
            View source story →
          </Link>
        ) : null}
      </CardContent>
    </Card>
  );
}
