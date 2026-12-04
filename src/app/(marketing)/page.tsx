import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { ButtonLink } from "@/components/ui/button";
import { StoryCard } from "@/components/intelligence/story-card";
import { toStoryCard } from "@/lib/intelligence/story-card";
import { PERSONAS } from "@/lib/constants";
import {
  TrendingUp,
  ShieldAlert,
  Building2,
  Landmark,
  Ship,
  Zap,
  Banknote,
  Stethoscope,
} from "lucide-react";

export const metadata: Metadata = {
  title: "SILA Intelligence — Egypt Business & Political Intelligence",
  description:
    "Know what happened. Understand why it matters. See what's coming next. AI-powered business, economic and political intelligence focused on Egypt.",
};

const QUESTIONS = [
  "What happened?",
  "Why does it matter?",
  "What does it mean for Egypt?",
  "Who is affected?",
  "Which industries and companies?",
  "Risk or opportunity?",
  "What could happen next?",
  "What should you watch?",
  "How important is this? (0–10)",
];

const SECTORS = [
  { icon: Zap, label: "Energy & LNG" },
  { icon: Banknote, label: "Banking & Markets" },
  { icon: Building2, label: "Real Estate & Construction" },
  { icon: Ship, label: "Trade, Ports & Suez Canal" },
  { icon: Landmark, label: "Government & Policy" },
  { icon: Stethoscope, label: "Healthcare & Pharma" },
];

export default async function HomePage() {
  const topEvents = await prisma.intelligenceEvent.findMany({
    where: { status: "PUBLISHED" },
    include: { impactScore: true, primaryIndustry: true },
    orderBy: { impactScore: { egyptImpactScore: "desc" } },
    take: 3,
  });

  return (
    <div>
      {/* Hero */}
      <section className="bg-ink-950 text-text-inverse">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="text-sm font-semibold tracking-wide text-gold-400 uppercase">
            AI-Powered Egypt Intelligence
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold leading-tight sm:text-5xl">
            Know what happened. Understand why it matters. See what&apos;s coming next.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-text-inverse-muted">
            AI-powered business, economic and political intelligence focused on Egypt — built for
            entrepreneurs, CEOs, CFOs, investors, bankers, consultants and government officials.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/register" size="lg">
              Get Your Daily Brief
            </ButtonLink>
            <ButtonLink href="/egypt-business-intelligence" variant="outline-invert" size="lg">
              Explore Intelligence
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* The differentiator */}
      <section className="border-b border-border bg-paper-raised">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold text-text-primary sm:text-3xl">
              Not a news feed. A briefing.
            </h2>
            <p className="mt-3 text-text-secondary">
              For every important development, SILA Intelligence doesn&apos;t stop at what
              happened — it works through the questions a business owner actually asks next.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {QUESTIONS.map((q, i) => (
              <div
                key={q}
                className="flex items-start gap-3 rounded-lg border border-border bg-paper p-4"
              >
                <span className="font-display text-lg font-semibold text-gold-500">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm text-text-primary">{q}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live feed preview */}
      {topEvents.length > 0 && (
        <section className="bg-paper">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold text-text-primary sm:text-3xl">
                  Today&apos;s highest Egypt Impact Score stories
                </h2>
                <p className="mt-2 text-text-secondary">
                  Sample intelligence from the platform — every story below is illustrative demo
                  content (clearly labeled), not live news.
                </p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {topEvents.map((e) => (
                <StoryCard key={e.id} story={toStoryCard(e)} href="/register" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Egypt Impact Score explainer */}
      <section className="border-y border-border bg-ink-950 text-text-inverse">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                Every major story gets an Egypt Impact Score
              </h2>
              <p className="mt-3 text-text-inverse-muted">
                A single 0–10 number that tells you, at a glance, how much a development matters
                for Egypt — backed by economic, political, investment, business and market impact
                sub-scores, short- and long-term relevance, and separate opportunity and risk
                scores.
              </p>
              <ul className="mt-6 space-y-2 text-sm text-text-inverse-muted">
                <li className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-opp-600" /> Opportunity Score — potential
                  upside, clearly hedged, never presented as guaranteed
                </li>
                <li className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-risk-600" /> Risk Score — probability and
                  potential impact, with what to monitor next
                </li>
              </ul>
            </div>
            <div className="flex items-center justify-center gap-6">
              {[9, 6, 3].map((score) => (
                <div key={score} className="flex flex-col items-center gap-2">
                  <div
                    className={`flex h-20 w-20 items-center justify-center rounded-full border-2 font-display text-2xl font-semibold ${
                      score >= 8
                        ? "border-risk-600 bg-risk-100 text-risk-700"
                        : score >= 5
                          ? "border-gold-500 bg-gold-100 text-gold-600"
                          : "border-opp-600 bg-opp-100 text-opp-700"
                    }`}
                  >
                    {score}
                  </div>
                  <span className="text-xs text-text-inverse-muted">
                    {score >= 8 ? "Critical" : score >= 5 ? "Material" : "Minor"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Coverage */}
      <section className="bg-paper-raised">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-display text-2xl font-semibold text-text-primary sm:text-3xl">
            Full-spectrum coverage, Egypt at the center
          </h2>
          <p className="mt-2 max-w-2xl text-text-secondary">
            Egypt, the GCC, Africa, Europe, the US and Asia — banking, energy, trade, real estate,
            healthcare, technology and government policy, all filtered through what actually
            matters for Egypt.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {SECTORS.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 rounded-lg border border-border p-4 text-center"
              >
                <Icon className="h-5 w-5 text-gold-600" />
                <span className="text-xs font-medium text-text-secondary">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Personas */}
      <section className="bg-paper">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-display text-2xl font-semibold text-text-primary sm:text-3xl">
            Built for the people who make Egypt decisions
          </h2>
          <div className="mt-8 flex flex-wrap gap-2">
            {PERSONAS.filter((p) => p.value !== "OTHER").map((p) => (
              <span
                key={p.value}
                className="rounded-full border border-border bg-paper-raised px-4 py-1.5 text-sm text-text-secondary"
              >
                {p.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-ink-950 text-text-inverse">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
          <h2 className="font-display text-3xl font-semibold">
            Get your Egypt Business Intelligence Brief
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-text-inverse-muted">
            Completely free, full enterprise-grade access. Personalized to your role, sectors
            and countries from day one — nothing held back behind a paywall.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <ButtonLink href="/register" size="lg">
              Get Your Daily Brief
            </ButtonLink>
            <Link
              href="/pricing"
              className="flex items-center text-sm font-medium text-text-inverse-muted hover:text-text-inverse"
            >
              What&apos;s included →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
