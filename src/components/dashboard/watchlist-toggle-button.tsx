"use client";

import { useState, useTransition } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleWatchlistAction } from "@/lib/actions/watchlist";
import { cn } from "@/lib/utils";
import type { WatchlistKind } from "@prisma/client";

export function WatchlistToggleButton({
  kind,
  entityId,
  path,
  initialWatching,
}: {
  kind: WatchlistKind;
  entityId: string;
  path: string;
  initialWatching: boolean;
}) {
  const [watching, setWatching] = useState(initialWatching);
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant={watching ? "secondary" : "outline-invert"}
      size="sm"
      className={cn(!watching && "border-border-strong text-text-primary hover:bg-black/5")}
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          const result = await toggleWatchlistAction({ kind, entityId, path });
          setWatching(result.watching);
        });
      }}
    >
      <Star className={cn("h-4 w-4", watching && "fill-current")} />
      {watching ? "Watching" : "Add to Watchlist"}
    </Button>
  );
}
