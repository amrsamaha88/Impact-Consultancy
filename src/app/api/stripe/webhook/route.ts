import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/db";
import { getStripeClient } from "@/lib/stripe/client";
import { writeAuditLog } from "@/lib/audit";
import type { SubscriptionStatus } from "@prisma/client";

export const runtime = "nodejs";

/// Stripe webhook — keeps Subscription rows in sync with what Stripe
/// actually billed. Unverified against a live Stripe account in this
/// environment (no STRIPE_WEBHOOK_SECRET here); written to the
/// standard Stripe Node SDK pattern — see DEPLOYMENT.md before relying
/// on it in production.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Stripe webhook not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  const body = await request.text();
  let event: Stripe.Event;
  try {
    const stripe = getStripeClient();
    event = stripe.webhooks.constructEvent(body, signature, secret);
  } catch (error) {
    return NextResponse.json(
      { error: `Invalid signature: ${error instanceof Error ? error.message : "unknown"}` },
      { status: 400 }
    );
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      const planCode = session.metadata?.planCode;
      if (userId && planCode && session.subscription) {
        const plan = await prisma.plan.findUnique({ where: { code: planCode as never } });
        if (plan) {
          await prisma.subscription.upsert({
            where: { userId },
            create: {
              userId,
              planId: plan.id,
              status: "ACTIVE",
              stripeCustomerId: String(session.customer),
              stripeSubscriptionId: String(session.subscription),
            },
            update: {
              planId: plan.id,
              status: "ACTIVE",
              stripeCustomerId: String(session.customer),
              stripeSubscriptionId: String(session.subscription),
            },
          });
        }
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      const existing = await prisma.subscription.findFirst({
        where: { stripeSubscriptionId: sub.id },
      });
      if (existing) {
        await prisma.subscription.update({
          where: { id: existing.id },
          data: {
            status: mapStripeStatus(sub.status),
            cancelAtPeriodEnd: sub.cancel_at_period_end,
          },
        });
      }
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice & { subscription?: string | { id: string } };
      const subId =
        typeof invoice.subscription === "string" ? invoice.subscription : invoice.subscription?.id;
      if (subId) {
        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: subId },
          data: { status: "PAST_DUE" },
        });
      }
      break;
    }
    default:
      break;
  }

  await writeAuditLog({ actorLabel: "stripe-webhook", action: `stripe.${event.type}` });
  return NextResponse.json({ received: true });
}

function mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  switch (status) {
    case "trialing":
      return "TRIALING";
    case "active":
      return "ACTIVE";
    case "past_due":
      return "PAST_DUE";
    case "canceled":
    case "unpaid":
      return "CANCELED";
    default:
      return "INCOMPLETE";
  }
}
