"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { runPipelineNowAction } from "@/lib/actions/admin-pipeline";
import { RefreshCw } from "lucide-react";

export function RunPipelineButton() {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-3">
      <Button
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setResult(null);
            const { summary } = await runPipelineNowAction();
            setResult(
              `${summary.eventsPublished} published, ${summary.eventsQueuedForReview} queued for review, ${summary.analysisFailures} failures.`
            );
          })
        }
      >
        <RefreshCw className={pending ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
        {pending ? "Running…" : "Run pipeline now"}
      </Button>
      {result ? <span className="text-sm text-text-secondary">{result}</span> : null}
    </div>
  );
}
