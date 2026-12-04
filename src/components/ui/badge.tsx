import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Tone = "neutral" | "gold" | "risk" | "opportunity" | "info" | "navy";

const tones: Record<Tone, string> = {
  neutral: "bg-black/5 text-text-secondary",
  gold: "bg-gold-100 text-gold-600",
  risk: "bg-risk-100 text-risk-700",
  opportunity: "bg-opp-100 text-opp-700",
  info: "bg-info-100 text-info-600",
  navy: "bg-navy-900 text-text-inverse",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/// The platform's signature 0-10 Egypt Impact Score indicator.
export function ImpactScoreBadge({ score, size = "md" }: { score: number; size?: "sm" | "md" | "lg" }) {
  const tone =
    score >= 8 ? "border-risk-600 text-risk-700 bg-risk-100" :
    score >= 5 ? "border-gold-500 text-gold-600 bg-gold-100" :
    "border-opp-600 text-opp-700 bg-opp-100";
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-11 w-11 text-sm",
    lg: "h-14 w-14 text-base",
  } as const;
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-full border-2 font-display font-semibold tabular-nums",
        tone,
        sizes[size]
      )}
      title="Egypt Impact Score (0-10)"
    >
      {score}
    </div>
  );
}

export function SourceTypeBadge({ type }: { type: "PRIMARY" | "SECONDARY" | "TERTIARY" }) {
  const map = {
    PRIMARY: { tone: "gold" as const, label: "Primary source" },
    SECONDARY: { tone: "info" as const, label: "Secondary source" },
    TERTIARY: { tone: "neutral" as const, label: "Tertiary source" },
  };
  const cfg = map[type];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

export function RiskLevelBadge({ level }: { level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" }) {
  const tone = level === "LOW" ? "neutral" : level === "MEDIUM" ? "gold" : "risk";
  return <Badge tone={tone}>{level.charAt(0) + level.slice(1).toLowerCase()} risk</Badge>;
}

export function UrgencyBadge({ level }: { level: "LOW" | "MEDIUM" | "HIGH" | "URGENT" }) {
  const tone = level === "LOW" ? "neutral" : level === "MEDIUM" ? "info" : level === "HIGH" ? "gold" : "risk";
  return <Badge tone={tone}>{level.charAt(0) + level.slice(1).toLowerCase()} urgency</Badge>;
}

export function DemoBadge() {
  return (
    <Badge tone="neutral" className="border border-dashed border-border-strong">
      Demo data
    </Badge>
  );
}
