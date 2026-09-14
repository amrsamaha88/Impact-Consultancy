/// Provider-agnostic AI abstraction (spec §11). The pipeline and Ask
/// Impact AI never talk to Anthropic's SDK directly — they call
/// `runAICompletion()` in ./index.ts, which delegates to whichever
/// AIProvider is configured. Swapping providers later means implementing
/// this interface once, not touching call sites.

export type AITaskTier = "fast" | "standard" | "deep";

export interface AICompletionRequest {
  /// The task-specific system prompt (see prompts.ts) — includes the
  /// §12 factual-accuracy rules on every call, not just the ones that
  /// "feel risky".
  system: string;
  /// The user-turn content (already includes any retrieved context).
  prompt: string;
  /// "fast" = cheap/simple (classification, extraction) — Haiku, no
  /// thinking. "standard" = most pipeline analysis — Sonnet, low-effort
  /// adaptive thinking. "deep" = Ask Impact AI research, report
  /// generation — Opus, higher-effort adaptive thinking.
  tier: AITaskTier;
  maxTokens?: number;
  /// Lets the mock/fallback provider (no ANTHROPIC_API_KEY configured)
  /// return a plausible, clearly-labeled canned response shaped like
  /// what this task expects, without having to parse prompt text. Real
  /// providers ignore this — the instruction lives in `system`/`prompt`.
  mockKind?: "analyze" | "ask" | "generic";
}

export interface AICompletionResult {
  text: string;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

export interface AIProvider {
  readonly name: string;
  modelFor(tier: AITaskTier): string;
  complete(req: AICompletionRequest): Promise<AICompletionResult>;
  /// Same contract as complete(), but yields text deltas for a
  /// streaming UI (Ask Impact AI). The final accumulated result is
  /// returned once the stream ends.
  streamComplete(
    req: AICompletionRequest,
    onDelta: (chunk: string) => void
  ): Promise<AICompletionResult>;
}
