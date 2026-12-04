import Stripe from "stripe";

let cached: Stripe | null = null;

/// Throws with a clear, catchable message when STRIPE_SECRET_KEY isn't
/// set, rather than failing at import time — callers (billing actions,
/// the webhook route) catch this and degrade gracefully instead of
/// crashing the app when payments aren't configured (true throughout
/// this build environment — see ENVIRONMENT_VARIABLES.md).
export function getStripeClient(): Stripe {
  if (cached) return cached;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured — see ENVIRONMENT_VARIABLES.md.");
  }
  cached = new Stripe(key);
  return cached;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
