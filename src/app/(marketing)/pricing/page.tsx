import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "SILA Intelligence is completely free — full enterprise-grade Egypt business, economic and political intelligence, no paid tiers.",
};

export default async function PricingPage() {
  const plan = await prisma.plan.findUnique({ where: { code: "FREE" } });
  const features = Array.isArray(plan?.features) ? (plan!.features as string[]) : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-gold-600">
          Free, enterprise-grade, for everyone
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-text-primary sm:text-4xl">
          SILA Intelligence is free — full stop
        </h1>
        <p className="mt-3 text-text-secondary">
          Every account gets the complete platform at no cost: the personalized daily brief,
          unlimited Ask Impact AI, unlimited watchlists and alerts, and the full opportunities
          and risk radar. There is no metered tier and nothing held back behind a paywall.
        </p>
      </div>

      <div className="mt-12">
        <Card className="mx-auto max-w-xl border-gold-500 ring-1 ring-gold-500">
          <CardContent className="flex flex-col items-center px-8 py-10 text-center">
            <h2 className="font-display text-xl font-semibold text-text-primary">
              {plan?.name ?? "Free"}
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              {plan?.description ?? "Full enterprise-grade Egypt intelligence — free for every account."}
            </p>
            <p className="mt-5 font-display text-4xl font-semibold text-text-primary">
              $0
              <span className="text-base font-normal text-text-muted"> forever</span>
            </p>
            <ul className="mt-6 w-full space-y-2.5 text-left">
              {(features.length > 0
                ? features
                : [
                    "Daily Egypt Business Brief email",
                    "Full personalized intelligence feed, unfiltered",
                    "Ask Impact AI, unlimited questions",
                    "Unlimited watchlist & alerts",
                    "Opportunities & risk radar",
                    "Custom research reports",
                  ]
              ).map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-text-secondary">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-opp-600" />
                  {f}
                </li>
              ))}
            </ul>
            <ButtonLink href="/register" size="lg" className="mt-8 w-full">
              Get started free
            </ButtonLink>
          </CardContent>
        </Card>
      </div>

      <p className="mt-10 text-center text-xs text-text-muted">
        {plan
          ? "No credit card required. No trial period — this is the whole platform."
          : "Plans haven't been seeded yet — run `npm run db:seed`."}
      </p>
    </div>
  );
}
