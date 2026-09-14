import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import { ingestSource } from "./ingest";
import { clusterNewsItems } from "./dedupe";
import { analyzeCluster, type NewsItemWithSource } from "./analyze";
import { runQualityGate } from "./qualityGate";
import { publishEvent } from "./publish";
import { evaluateAlertsForEvent } from "./alerts";

export interface PipelineRunSummary {
  sourcesChecked: number;
  itemsIngested: number;
  clustersFormed: number;
  eventsPublished: number;
  eventsQueuedForReview: number;
  analysisFailures: number;
  alertsDelivered: number;
  errors: string[];
}

export interface RunPipelineOptions {
  /// Restrict to specific sources (used by the demo seed and by
  /// "re-check this source" in the admin panel). Omit to run every
  /// active source.
  sourceIds?: string[];
  /// Marks every event this run publishes as demo content — used only
  /// by the seed script.
  isDemo?: boolean;
  actorLabel?: string;
}

/// The full pipeline: SOURCE COLLECTION → EVENT DETECTION → DUPLICATE
/// REMOVAL → FACT EXTRACTION/ANALYSIS → EGYPT RELEVANCE → IMPACT
/// ANALYSIS → OPPORTUNITY/RISK ANALYSIS → QUALITY GATE → PUBLISH (§10).
/// Personalization and email delivery are separate, downstream steps
/// (lib/email/dailyBrief.ts) that read published events rather than
/// re-running analysis — each event is analyzed exactly once.
export async function runPipeline(options: RunPipelineOptions = {}): Promise<PipelineRunSummary> {
  const summary: PipelineRunSummary = {
    sourcesChecked: 0,
    itemsIngested: 0,
    clustersFormed: 0,
    eventsPublished: 0,
    eventsQueuedForReview: 0,
    analysisFailures: 0,
    alertsDelivered: 0,
    errors: [],
  };

  const sources = await prisma.source.findMany({
    where: {
      isActive: true,
      ...(options.sourceIds ? { id: { in: options.sourceIds } } : {}),
    },
  });
  summary.sourcesChecked = sources.length;

  for (const source of sources) {
    const result = await ingestSource(source);
    summary.itemsIngested += result.itemsNew;
    if (result.status === "FAILED" && result.errorMessage) {
      summary.errors.push(`${source.name}: ${result.errorMessage}`);
    }
  }

  const rawItems = await prisma.newsItem.findMany({
    where: {
      status: "RAW",
      ...(options.sourceIds ? { sourceId: { in: options.sourceIds } } : {}),
    },
    include: { source: true },
    orderBy: { publishedAt: "asc" },
  });

  const clusters = clusterNewsItems<NewsItemWithSource>(rawItems);
  summary.clustersFormed = clusters.length;

  for (const cluster of clusters) {
    try {
      const outcome = await analyzeCluster(cluster);
      if (!outcome.ok || !outcome.result) {
        summary.analysisFailures++;
        summary.errors.push(outcome.error ?? "Unknown analysis failure");
        continue;
      }

      const gate = runQualityGate(cluster, outcome.result);
      const { intelligenceEventId } = await publishEvent({
        cluster,
        analysis: outcome.result,
        gate,
        isDemo: options.isDemo,
      });

      if (gate.status === "PUBLISHED") {
        summary.eventsPublished++;
        summary.alertsDelivered += await evaluateAlertsForEvent({
          intelligenceEventId,
          egyptImpactScore: outcome.result.scores.egyptImpactScore,
        });
      } else {
        summary.eventsQueuedForReview++;
      }
    } catch (error) {
      summary.analysisFailures++;
      summary.errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  await writeAuditLog({
    actorLabel: options.actorLabel ?? "pipeline",
    action: "pipeline.run",
    metadata: { ...summary },
  });

  return summary;
}
