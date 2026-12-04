import Anthropic from "@anthropic-ai/sdk";
import type { AICompletionRequest, AICompletionResult, AIProvider, AITaskTier } from "./types";

const MODELS: Record<AITaskTier, string> = {
  fast: "claude-haiku-4-5",
  standard: "claude-sonnet-5",
  deep: "claude-opus-5",
};

// Thinking effort per tier. "fast" tasks are structured-JSON extraction/
// classification with no need for deliberation; "standard" pipeline
// analysis gets a little; "deep" (Ask Impact AI research, reports) gets
// real budget. See AI_PIPELINE.md for the reasoning behind this split —
// it's the §34 cost-control requirement made concrete.
const EFFORT: Record<AITaskTier, "low" | "medium" | "high"> = {
  fast: "low",
  standard: "low",
  deep: "high",
};

export class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  modelFor(tier: AITaskTier): string {
    return MODELS[tier];
  }

  async complete(req: AICompletionRequest): Promise<AICompletionResult> {
    const model = this.modelFor(req.tier);
    const started = Date.now();

    const response = await this.client.messages.create({
      model,
      max_tokens: req.maxTokens ?? 2048,
      system: req.system,
      thinking: { type: "adaptive" },
      output_config: { effort: EFFORT[req.tier] },
      messages: [{ role: "user", content: req.prompt }],
    });

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    return {
      text,
      provider: this.name,
      model,
      inputTokens: response.usage.input_tokens,
      outputTokens: response.usage.output_tokens,
      latencyMs: Date.now() - started,
    };
  }

  async streamComplete(
    req: AICompletionRequest,
    onDelta: (chunk: string) => void
  ): Promise<AICompletionResult> {
    const model = this.modelFor(req.tier);
    const started = Date.now();

    const stream = this.client.messages.stream({
      model,
      max_tokens: req.maxTokens ?? 2048,
      system: req.system,
      thinking: { type: "adaptive" },
      output_config: { effort: EFFORT[req.tier] },
      messages: [{ role: "user", content: req.prompt }],
    });

    stream.on("text", (delta) => onDelta(delta));

    const finalMessage = await stream.finalMessage();
    const text = finalMessage.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    return {
      text,
      provider: this.name,
      model,
      inputTokens: finalMessage.usage.input_tokens,
      outputTokens: finalMessage.usage.output_tokens,
      latencyMs: Date.now() - started,
    };
  }
}
