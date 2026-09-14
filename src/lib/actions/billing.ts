"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/guards";
import { getStripeClient } from "@/lib/stripe/client";
import { writeAuditLog } from "@/lib/audit";
import type { SubscriptionPlanCode } from "@prisma/client";

export type BillingActionState = { error?: string } | undefined;

/// Starts a Stripe Checkout session for the given plan/cycle and
/// redirects there. Every failure mode (no Stripe key, plan has no
/// price ID yet) returns a friendly error instead of a 500 — this is
/// the one integration in the app we can't exercise end-to-end in this
/// environment (no live Stripe account), so it's written defensively.
/// See DEPLOYMENT.md for how to connect a real Stripe account.
export async function createCheckoutSessionAction(
  _prev: BillingActionState,
  formData: FormData
): Promise<BillingActionState> {
  const user = await requireUser();
  const planCode = String(formData.get("planCode") ?? "") as SubscriptionPlanCode;
  const billingCycle = String(formData.get("billingCycle") ?? "monthly");

  const plan = await prisma.plan.findUnique({ where: { code: planCode } });
  if (!plan) return { error: "Plan not found." };

  const priceId = billingCycle === "annual" ? plan.stripePriceIdAnnual : plan.stripePriceIdMonthly;
  if (!priceId) {
    return {
      error:
        "This plan isn't connected to a Stripe price yet — set stripePriceIdMonthly/Annual for it (via the database or a future admin billing screen).",
    };
  }

  let stripe;
  try {
    stripe = getStripeClient();
  } catch {
    return { error: "Payments aren't configured on this server yet. Set STRIPE_SECRET_KEY." };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const existingSubscription = await prisma.subscription.findUnique({ where: { userId: user.id } });

  let customerId = existingSubscription?.stripeCustomerId ?? undefined;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      metadata: { userId: user.id },
    });
    customerId = customer.id;
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard/settings?checkout=success`,
    cancel_url: `${appUrl}/pricing?checkout=cancelled`,
    metadata: { userId: user.id, planCode },
  });

  await writeAuditLog({
    userId: user.id,
    action: "billing.checkout_started",
    metadata: { planCode, billingCycle },
  });

  if (!session.url) return { error: "Could not start checkout — try again." };
  redirect(session.url);
}
