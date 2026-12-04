"use client";

import { useState, useTransition } from "react";
import { toggleSourceActiveAction, checkSourceNowAction } from "@/lib/actions/admin-sources";
import { Button } from "@/components/ui/button";

export function SourceRowActions({ sourceId, isActive }: { sourceId: string; isActive: boolean }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant="secondary"
        disabled={pending}
        onClick={() => startTransition(() => toggleSourceActiveAction(sourceId, !isActive))}
      >
        {isActive ? "Deactivate" : "Activate"}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const r = await checkSourceNowAction(sourceId);
            setResult(`${r.itemsFound} found, ${r.itemsNew} new`);
          })
        }
      >
        Check now
      </Button>
      {result ? <span className="text-xs text-text-muted">{result}</span> : null}
    </div>
  );
}
