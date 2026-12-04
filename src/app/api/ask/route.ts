import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser, getRequestMeta } from "@/lib/auth/session";
import { rateLimit, RATE_LIMITS } from "@/lib/rateLimit";
import { getPersonalizationProfile } from "@/lib/intelligence/feed";
import { retrieveEventsForQuestion } from "@/lib/intelligence/retrieval";
import { runAICompletionStream } from "@/lib/ai";
import { SYSTEM_ASK_IMPACT_AI, buildAskPrompt } from "@/lib/ai/prompts";
import { writeAuditLog } from "@/lib/audit";

export const runtime = "nodejs";

/// Ask Impact AI. Streams the answer as plain text chunks; once the
/// stream ends, persists the full Q&A (with citations) to AskQuery so
/// it's auditable and so the exact same question doesn't need to pay
/// for a fresh AI call if surfaced again later (§34 cost control —
/// see ROADMAP.md for the caching upgrade).
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in to use Ask Impact AI." }, { status: 401 });
  }

  const { ipAddress } = await getRequestMeta();
  const rl = rateLimit(
    `ask:${user.id}`,
    RATE_LIMITS.askImpactAi.limit,
    RATE_LIMITS.askImpactAi.windowMs
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "You've hit the question limit for now. Try again in a bit." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (question.length < 3) {
    return NextResponse.json({ error: "Ask a real question." }, { status: 400 });
  }
  if (question.length > 500) {
    return NextResponse.json({ error: "Keep questions under 500 characters." }, { status: 400 });
  }

  const [events, profile] = await Promise.all([
    retrieveEventsForQuestion(question, user, 8),
    getPersonalizationProfile(user.id),
  ]);

  const prompt = buildAskPrompt({
    question,
    personaContext: profile.persona ? `Asker's role: ${profile.persona}` : undefined,
    events: events.map((e, i) => ({
      index: i + 1,
      headline: e.headline,
      bottomLine: e.bottomLine,
      whatHappened: e.whatHappened,
      egyptImpact: e.egyptImpact,
      eventDate: e.eventDate.toISOString().slice(0, 10),
      egyptImpactScore: e.egyptImpactScore,
      url: `/dashboard/story/${e.slug}`,
    })),
  });

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const { result, aiRunId } = await runAICompletionStream(
          {
            system: SYSTEM_ASK_IMPACT_AI,
            prompt,
            tier: "deep",
            maxTokens: 1200,
            mockKind: "ask",
          },
          { kind: "QUESTION_ANSWERING" },
          (chunk) => controller.enqueue(encoder.encode(chunk))
        );

        const citations = events.map((e, i) => ({
          index: i + 1,
          headline: e.headline,
          url: `/dashboard/story/${e.slug}`,
        }));

        await prisma.askQuery.create({
          data: {
            userId: user.id,
            question,
            answer: result.text,
            citationsJson: citations,
            aiRunId,
          },
        });

        // Trailer marker the client splits on to render citations
        // separately from the streamed answer text.
        controller.enqueue(encoder.encode(`\n\n<<<CITATIONS>>>${JSON.stringify(citations)}`));
        await writeAuditLog({
          userId: user.id,
          action: "ask.question",
          ipAddress,
          metadata: { question, eventCount: events.length },
        });

        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
