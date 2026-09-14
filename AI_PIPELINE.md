# AI Architecture & Intelligence Pipeline

## Provider abstraction

Nothing in the app talks to the Anthropic SDK directly except
`src/lib/ai/anthropic-provider.ts`. Everything else — the pipeline, Ask
Impact AI — calls `runAICompletion()` / `runAICompletionStream()` in
`src/lib/ai/index.ts`, which:

1. Picks a provider: `AnthropicProvider` if `ANTHROPIC_API_KEY` is set,
   otherwise `MockProvider` (`src/lib/ai/mock-provider.ts`).
2. Writes an `AIRun` row before the call (`status: RUNNING`) and updates
   it after (`SUCCEEDED`/`FAILED`, token counts, estimated cost,
   latency) — every call is audited whether or not it fails.

To add a second provider (OpenAI, a local model, whatever), implement
`AIProvider` (`src/lib/ai/types.ts`: `modelFor`, `complete`,
`streamComplete`) and register it in `getAIProvider()`. Nothing else in
the app needs to change.

### Why there's a mock provider, and what it actually does

This build environment has no `ANTHROPIC_API_KEY`. Rather than the app
being unusable without one, `MockProvider` stands in — but it never
pretends to be real analysis:

- Every `"analyze"` response comes back with **confidence: 1%**, by
  design. The pipeline's quality gate (`lib/pipeline/qualityGate.ts`)
  requires ≥60% confidence to auto-publish, so mock output *always*
  routes to admin review, never straight to the dashboard.
- Every `"ask"` response states plainly that no API key is configured
  and that this is a placeholder, before echoing the question.
- Streaming is simulated (word-by-word) so the UI's streaming code path
  is genuinely exercised either way.

Set `ANTHROPIC_API_KEY` and everything above switches to real Claude
calls with no other code change.

### Model selection (cost control, spec §34)

| Tier | Model | Used for |
|---|---|---|
| `fast` | `claude-haiku-4-5` | reserved for future cheap/simple tasks (not currently on the hot path — the pipeline's single merged-analysis call is `standard`) |
| `standard` | `claude-sonnet-5` | the pipeline's per-event analysis call |
| `deep` | `claude-opus-5` | Ask Impact AI question-answering |

Pricing (`src/lib/ai/pricing.ts`) is Anthropic's first-party per-token
rate at time of writing — refresh it if pricing changes; it only feeds
`AIRun.costUsd` for reporting, never sent to the API.

**One call per event, not per article.** The pipeline never calls the
model once per raw article — it dedupes first (see below), then makes
exactly one `"standard"`-tier call per merged event cluster. Ask Impact
AI also costs one call per question, with retrieval handled by a cheap
in-process keyword/recency rank rather than a second AI call (see
"Retrieval" below). This is the concrete implementation of spec §34:
"process each event once... reuse analysis where appropriate."

## Pipeline stages (`src/lib/pipeline/`)

```
ingest.ts        Source -> connector.fetch() -> NewsItem rows (status: RAW)
                 + a SourceFetchLog row either way (success or failure)
dedupe.ts        cluster RAW NewsItems -> NewsItem[][]  (pure, no AI call)
analyze.ts       one AI call per cluster -> validated AnalyzeEventResult
qualityGate.ts   decide PUBLISHED vs PENDING_REVIEW        (pure, no AI call)
publish.ts       write IntelligenceEvent + ImpactScore + EventSource(s)
                 + EventEntity links + Opportunity/Risk, in one transaction
alerts.ts        match the new event against active AlertRules -> AlertDelivery
run.ts           orchestrates all of the above; returns a summary
```

`scripts/run-pipeline.ts` is the CLI entry point (`npm run
pipeline:run`); `/admin/pipeline` has a "Run pipeline now" button calling
the same `runPipeline()`; `GET /api/cron/daily-pipeline` (behind
`CRON_SECRET`) is the scheduled entry point.

### Dedupe: title+excerpt Jaccard similarity, not an AI call

`dedupe.ts` clusters raw items by token-overlap similarity on
title+excerpt (normalized, stopword-filtered, numeric tokens kept
regardless of length — a matching "27.25%" across two headlines is a
strong same-event signal) within a 3-day window. This is deliberately
cheap: an LLM-judged dedupe pass would cost one AI call **per pair** of
candidate items, which fights the cost-control requirement directly.
It's calibrated against a real case in `tests/unit/dedupe.test.ts`
(three differently-worded reports of the same CBE rate decision
correctly merge into one cluster) — and it has a known limitation:
greedy, order-dependent clustering can occasionally leave a genuine
duplicate unmerged. That becomes two published stories rather than one —
recoverable by an admin, not silently wrong. An LLM tie-breaker for
borderline similarity scores only is the natural Phase 2 upgrade (see
ROADMAP.md) — most pairs are either obviously the same story or
obviously not, so it would only need to fire rarely.

### Analysis: one structured JSON call

`prompts.ts`'s `SYSTEM_ANALYZE_EVENT` is the single largest prompt in
the app — it encodes:

- **§12 factual accuracy rules**, verbatim in every system prompt via
  `ACCURACY_RULES`: never invent facts/stats/quotes/relationships/
  decisions; separate FACT from ANALYSIS/INFERENCE/FORECAST; say
  "Insufficient public information to determine this" rather than
  guessing; hedge every opportunity/risk and every "what happens next."
- **§13 voice rules** (`VOICE_RULES`): direct, executive, no jargon —
  with a worked bad/good example baked into the prompt itself.
- **§37 response structure** and **§38's "Bottom line:" prefix**
  requirement, enforced by the JSON schema the model is asked to fill.

The model's raw text is parsed (`lib/ai/json.ts`, strips markdown fences
defensively) and validated against `analyzeEventResultSchema`
(`lib/ai/schemas.ts`, zod) **before** anything touches the database —
out-of-range scores, an invalid enum value, or malformed JSON all fail
closed (the cluster is left `RAW` for the next run to retry, per
`run.ts`), never partially written.

### Quality gate (§40)

Auto-publish requires **all** of: at least one primary source *or* two+
corroborating sources; AI-reported confidence ≥60%; `whatHappened` and
`bottomLine` both present; an Egypt-impact statement present whenever
the event is marked Egypt-related. Anything short of that goes to
`PENDING_REVIEW` with the specific reasons attached
(`IntelligenceEvent.rejectionReason`) — visible in `/admin/stories`.
Unit-tested in `tests/unit/qualityGate.test.ts`.

### Entity resolution: link, never invent

`publish.ts` resolves the AI's extracted company/person/organization
name strings against the *existing* `Company`/`Person`/`Organization`
tables (case-insensitive contains match) and links what matches — it
never creates a new company or person record from an AI-extracted name.
An unmatched name still appears in the event's prose; it becomes a
tracked entity only when an admin deliberately adds it (§8/§9's "the
initial database should be configurable rather than hard-coded").

## Ask Impact AI

`POST /api/ask` (`src/app/api/ask/route.ts`):

1. **Retrieval** (`lib/intelligence/retrieval.ts`) — the same
   cheap-keyword-overlap approach as dedupe, over the 100 most recent
   `PUBLISHED` events, boosted by the asker's industry/country interest,
   falling back to the highest-impact recent events when nothing
   keyword-matches (so "what happened in Egypt today?" still returns
   something). No AI call spent on retrieval.
2. One `"deep"`-tier streamed call with `SYSTEM_ASK_IMPACT_AI`, which
   restricts the model to the supplied events as its evidence base and
   requires numbered citations — never general/outside knowledge for
   factual claims about specific events or figures.
3. The stream is forwarded to the client as it generates; once complete,
   the full Q&A (with citations) is persisted to `AskQuery` — both for
   audit and so a repeated identical question could be served from cache
   in a future revision without a fresh AI call (not yet implemented;
   see ROADMAP.md).

## Refreshing model IDs/pricing

Anthropic ships new models faster than most docs get updated. Before
changing `src/lib/ai/anthropic-provider.ts` or `pricing.ts`, check
current model IDs and pricing rather than trusting this file or training
data — the `claude-api` skill (if you're working with Claude Code) or
https://docs.claude.com/en/docs/about-claude/models are the sources of
truth.
