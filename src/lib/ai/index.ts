import type { AIRunKind } from "@prisma/client";
import { prisma } from "@/lib/db";
import { AnthropicProvider } from "./anthropic-provider";
import { MockProvider } from "./mock-provider";
import { estimateCostUsd } from "./pricing";
import type { AICompletionRequest, AICompletionResult, AIProvider } from "./types";

export * from "./types";
export { parseJsonResponse } from "./json";

let cachedProvider: AIProvider | null = null;

/// The one place that decides which AIProvider backs the app. Everything
/// else (pipeline, Ask Impact AI) goes through runAICompletion() below.
export function getAIProvider(): AIProvider {
  if (cachedProvider) return cachedProvider;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  cachedProvider = apiKey ? new AnthropicProvider(apiKey) : new MockProvider();
  return cachedProvider;
}

export function isAIConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export interface RunAICompletionOptions {
  kind: AIRunKind;
  relatedIntelligenceEventId?: string;
}

/// Wraps AIProvider.complete() with AIRun logging (§34: track requests,
/// tokens, cost, latency, failures) so every call is auditable and cost
/// is visible in the admin panel — whether or not it succeeds.
export async function runAICompletion(
  req: AICompletionRequest,
  options: RunAICompletionOptions
): Promise<{ result: AICompletionResult; aiRunId: string }> {
  const provider = getAIProvider();
  const model = provider.modelFor(req.tier);

  const aiRun = await prisma.aIRun.create({
    data: {
      kind: options.kind,
      provider: provider.name,
      model,
      status: "RUNNING",
      relatedIntelligenceEventId: options.relatedIntelligenceEventId,
    },
  });

  try {
    const result = await provider.complete(req);
    const costUsd = estimateCostUsd(result.model, result.inputTokens, result.outputTokens);
    await prisma.aIRun.update({
      where: { id: aiRun.id },
      data: {
        status: "SUCCEEDED",
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        latencyMs: result.latencyMs,
        costUsd: costUsd ?? undefined,
        finishedAt: new Date(),
      },
    });
    return { result, aiRunId: aiRun.id };
  } catch (error) {
    await prisma.aIRun.update({
      where: { id: aiRun.id },
      data: {
        status: "FAILED",
        errorMessage: error instanceof Error ? error.message.slice(0, 2000) : String(error),
        finishedAt: new Date(),
      },
    });
    throw error;
  }
}

export async function runAICompletionStream(
  req: AICompletionRequest,
  options: RunAICompletionOptions,
  onDelta: (chunk: string) => void
): Promise<{ result: AICompletionResult; aiRunId: string }> {
  const provider = getAIProvider();
  const model = provider.modelFor(req.tier);

  const aiRun = await prisma.aIRun.create({
    data: {
      kind: options.kind,
      provider: provider.name,
      model,
      status: "RUNNING",
      relatedIntelligenceEventId: options.relatedIntelligenceEventId,
    },
  });

  try {
    const result = await provider.streamComplete(req, onDelta);
    const costUsd = estimateCostUsd(result.model, result.inputTokens, result.outputTokens);
    await prisma.aIRun.update({
      where: { id: aiRun.id },
      data: {
        status: "SUCCEEDED",
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        latencyMs: result.latencyMs,
        costUsd: costUsd ?? undefined,
        finishedAt: new Date(),
      },
    });
    return { result, aiRunId: aiRun.id };
  } catch (error) {
    await prisma.aIRun.update({
      where: { id: aiRun.id },
      data: {
        status: "FAILED",
        errorMessage: error instanceof Error ? error.message.slice(0, 2000) : String(error),
        finishedAt: new Date(),
      },
    });
    throw error;
  }
}
