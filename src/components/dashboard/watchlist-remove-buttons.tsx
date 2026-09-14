"use client";

import { useTransition } from "react";
import { X } from "lucide-react";
import { removeWatchlistItemAction } from "@/lib/actions/watchlist";
import { deleteAlertRuleAction } from "@/lib/actions/alerts";

export function RemoveWatchlistButton({ itemId, path }: { itemId: string; path: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => removeWatchlistItemAction(itemId, path))}
      className="rounded-md p-1.5 text-text-muted hover:bg-black/5 hover:text-risk-600"
      aria-label="Remove from watchlist"
    >
      <X className="h-4 w-4" />
    </button>
  );
}

export function RemoveAlertButton({ ruleId }: { ruleId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => deleteAlertRuleAction(ruleId))}
      className="rounded-md p-1.5 text-text-muted hover:bg-black/5 hover:text-risk-600"
      aria-label="Delete alert"
    >
      <X className="h-4 w-4" />
    </button>
  );
}
