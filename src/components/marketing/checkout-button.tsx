"use client";

import { useActionState } from "react";
import { createCheckoutSessionAction, type BillingActionState } from "@/lib/actions/billing";
import { Button } from "@/components/ui/button";

export function CheckoutButton({
  planCode,
  featured,
}: {
  planCode: string;
  featured: boolean;
}) {
  const [state, formAction, pending] = useActionState<BillingActionState, FormData>(
    createCheckoutSessionAction,
    undefined
  );

  return (
    <form action={formAction} className="mt-6">
      <input type="hidden" name="planCode" value={planCode} />
      <input type="hidden" name="billingCycle" value="monthly" />
      <Button
        type="submit"
        variant={featured ? "primary" : "secondary"}
        className="w-full"
        disabled={pending}
      >
        {pending ? "Redirecting…" : "Upgrade"}
      </Button>
      {state?.error ? <p className="mt-2 text-xs text-risk-600">{state.error}</p> : null}
    </form>
  );
}
