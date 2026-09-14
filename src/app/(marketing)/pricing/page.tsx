import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { getOptionalUser } from "@/lib/auth/guards";
import { CheckoutButton } from "@/components/marketing/checkout-button";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Impact Intelligence plans — Free, Pro, Executive and Enterprise.",
};

export default async function PricingPage() {
  const [plans, user] = await Promise.all([
    prisma.plan.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    getOptionalUser(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="font-display text-3xl font-semibold text-text-primary sm:text-4xl">
          Plans built for how you actually use intelligence
        </h1>
        <p className="mt-3 text-text-secondary">
          Start free. Upgrade when you need Ask Impact AI, unlimited alerts and custom research.
          Pricing is configurable by the Impact Intelligence team — figures below are current
          list prices, not final until checkout.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan, i) => {
          const features = Array.isArray(plan.features) ? (plan.features as string[]) : [];
          const featured = plan.code === "PRO";
          return (
            <Card
              key={plan.id}
              className={cn(
                "flex flex-col",
                featured && "border-gold-500 ring-1 ring-gold-500"
              )}
            >
              <CardContent className="flex flex-1 flex-col">
                {featured ? (
                  <span className="mb-2 w-fit rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-medium text-gold-600">
                    Most popular
                  </span>
                ) : null}
                <h2 className="font-display text-xl font-semibold text-text-primary">{plan.name}</h2>
                <p className="mt-1 text-sm text-text-secondary">{plan.description}</p>
                <div className="mt-5">
                  {plan.priceMonthlyUsd != null ? (
                    <p className="font-display text-3xl font-semibold text-text-primary">
                      ${Number(plan.priceMonthlyUsd).toFixed(0)}
                      <span className="text-base font-normal text-text-muted"> /month</span>
                    </p>
                  ) : (
                    <p className="font-display text-2xl font-semibold text-text-primary">
                      Custom pricing
                    </p>
                  )}
                </div>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-text-secondary">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-opp-600" />
                      {f}
                    </li>
                  ))}
                </ul>
                {user && plan.code !== "FREE" && plan.code !== "ENTERPRISE" ? (
                  <CheckoutButton planCode={plan.code} featured={featured} />
                ) : (
                  <ButtonLink
                    href={plan.code === "ENTERPRISE" ? "/dashboard/settings" : "/register"}
                    variant={featured ? "primary" : "secondary"}
                    className="mt-6 w-full"
                  >
                    {plan.code === "ENTERPRISE" ? "Talk to us" : "Get started"}
                  </ButtonLink>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
      <p className="mt-10 text-center text-xs text-text-muted">
        {plans.length === 0
          ? "Plans haven't been seeded yet — run `npm run db:seed`."
          : "Annual billing available at a discount. Cancel anytime."}
      </p>
    </div>
  );
}
