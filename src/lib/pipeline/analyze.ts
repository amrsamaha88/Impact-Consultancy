import type { NewsItem, Source } from "@prisma/client";
import { runAICompletion, parseJsonResponse } from "@/lib/ai";
import { SYSTEM_ANALYZE_EVENT, buildAnalyzeEventPrompt } from "@/lib/ai/prompts";
import { analyzeEventResultSchema, type AnalyzeEventResult } from "@/lib/ai/schemas";

export type NewsItemWithSource = NewsItem & { source: Source };

export interface AnalyzeClusterOutcome {
  ok: boolean;
  result?: AnalyzeEventResult;
  aiRunId: string;
  error?: string;
}

/// The one AI call per event cluster (§34: process each event once).
export async function analyzeCluster(
  cluster: NewsItemWithSource[]
): Promise<AnalyzeClusterOutcome> {
  const prompt = buildAnalyzeEventPrompt({
    sources: cluster.map((item) => ({
      title: item.title,
      publication: item.source.name,
      sourceType: item.source.sourceType,
      publishedAt: item.publishedAt?.toISOString() ?? null,
      excerpt: item.excerpt,
      url: item.url,
    })),
  });

  const { result, aiRunId } = await runAICompletion(
    {
      system: SYSTEM_ANALYZE_EVENT,
      prompt,
      tier: "standard",
      maxTokens: 3000,
      mockKind: "analyze",
    },
    { kind: "SUMMARIZE" }
  );

  const parsed = parseJsonResponse<unknown>(result.text);
  if (!parsed) {
    return { ok: false, aiRunId, error: "AI response was not valid JSON" };
  }

  const validated = analyzeEventResultSchema.safeParse(parsed);
  if (!validated.success) {
    return {
      ok: false,
      aiRunId,
      error: `AI response failed schema validation: ${validated.error.message}`,
    };
  }

  return { ok: true, result: validated.data, aiRunId };
}
