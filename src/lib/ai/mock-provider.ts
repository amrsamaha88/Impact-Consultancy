import type { AICompletionRequest, AICompletionResult, AIProvider, AITaskTier } from "./types";

/// Fallback provider used when ANTHROPIC_API_KEY is not configured, so
/// the app is runnable/demoable without live credentials (this build
/// environment has none). It NEVER pretends to be real analysis: every
/// "analyze" response comes back at low confidence so the pipeline's
/// quality gate (§40) routes it to admin review instead of
/// auto-publishing, and every "ask" answer says plainly that it's a
/// placeholder. Nothing from this provider should reach an end user
/// without a human — or a real API key — in the loop.
export class MockProvider implements AIProvider {
  readonly name = "mock";

  modelFor(_tier: AITaskTier): string {
    return "mock-fallback";
  }

  async complete(req: AICompletionRequest): Promise<AICompletionResult> {
    const started = Date.now();
    const text = buildMockResponse(req);
    return {
      text,
      provider: this.name,
      model: this.modelFor(req.tier),
      inputTokens: Math.ceil((req.system.length + req.prompt.length) / 4),
      outputTokens: Math.ceil(text.length / 4),
      latencyMs: Date.now() - started,
    };
  }

  async streamComplete(
    req: AICompletionRequest,
    onDelta: (chunk: string) => void
  ): Promise<AICompletionResult> {
    const result = await this.complete(req);
    // Simulate streaming so callers exercising the streaming path (Ask
    // Impact AI's UI) behave the same with or without a live key.
    const words = result.text.split(" ");
    for (const word of words) {
      onDelta(word + " ");
    }
    return result;
  }
}

function buildMockResponse(req: AICompletionRequest): string {
  switch (req.mockKind) {
    case "analyze":
      return JSON.stringify(
        {
          headline: "Analysis unavailable — no AI provider configured",
          dek: "Set ANTHROPIC_API_KEY to enable live analysis.",
          whatHappened:
            "This item was ingested but could not be analyzed because no Claude API key is configured on this server.",
          whyItMatters: "Insufficient public information to determine this.",
          egyptImpact: "Insufficient public information to determine this.",
          businessImpact: "Insufficient public information to determine this.",
          whoShouldCare: "Insufficient public information to determine this.",
          opportunityNote: null,
          riskNote: null,
          whatHappensNext: null,
          bottomLine:
            "Bottom line: this story needs a configured AI provider (or manual editorial review) before it can be published.",
          isEgyptRelated: true,
          isGovernmentRelated: false,
          isMarketRelated: false,
          datelineCountryCode: "EG",
          primaryIndustrySlug: null,
          relevantPersonas: [],
          scores: {
            egyptImpactScore: 0,
            economicImpact: 0,
            politicalImpact: 0,
            investmentImpact: 0,
            businessImpact: 0,
            marketImpact: 0,
            shortTermRelevance: 0,
            longTermRelevance: 0,
            opportunityScore: 0,
            riskScore: 0,
            confidence: 1,
          },
          opportunity: null,
          risk: null,
          entities: { companies: [], people: [], organizations: [], countries: [] },
        },
        null,
        2
      );
    case "ask":
      return (
        "I can't answer this yet — no Claude API key is configured on this server, so Ask Impact AI is running in " +
        "placeholder mode. Set ANTHROPIC_API_KEY (see ENVIRONMENT_VARIABLES.md) to enable real answers grounded in " +
        "the intelligence database.\n\nYour question was recorded: \"" +
        truncate(req.prompt, 200) +
        "\""
      );
    default:
      return "AI provider not configured (ANTHROPIC_API_KEY missing) — this is a placeholder response.";
  }
}

function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n) + "…" : s;
}
