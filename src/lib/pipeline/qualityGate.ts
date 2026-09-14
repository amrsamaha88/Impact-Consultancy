import type { NewsItemWithSource } from "./analyze";
import type { AnalyzeEventResult } from "@/lib/ai/schemas";

/// §40 quality control, made concrete. Anything that doesn't clear the
/// bar goes to admin review instead of publishing automatically — never
/// silently dropped, never silently trusted.
export interface QualityGateOutcome {
  status: "PUBLISHED" | "PENDING_REVIEW";
  reasons: string[];
}

const MIN_AUTO_PUBLISH_CONFIDENCE = 60;

export function runQualityGate(
  cluster: NewsItemWithSource[],
  analysis: AnalyzeEventResult
): QualityGateOutcome {
  const reasons: string[] = [];

  if (cluster.length === 0) {
    reasons.push("No sources attached to this event.");
  }
  const hasPrimarySource = cluster.some((i) => i.source.sourceType === "PRIMARY");
  if (!hasPrimarySource && cluster.length < 2) {
    reasons.push("Single secondary/tertiary source with no primary-source corroboration.");
  }

  if (analysis.scores.confidence < MIN_AUTO_PUBLISH_CONFIDENCE) {
    reasons.push(
      `AI confidence ${analysis.scores.confidence}% is below the ${MIN_AUTO_PUBLISH_CONFIDENCE}% auto-publish threshold.`
    );
  }

  if (!analysis.whatHappened || !analysis.bottomLine) {
    reasons.push("Missing required whatHappened/bottomLine fields.");
  }

  if (analysis.isEgyptRelated && !analysis.egyptImpact) {
    reasons.push("Marked Egypt-related but no Egypt impact statement provided.");
  }

  return {
    status: reasons.length === 0 ? "PUBLISHED" : "PENDING_REVIEW",
    reasons,
  };
}
