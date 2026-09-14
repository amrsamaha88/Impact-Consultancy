"use client";

import { useActionState } from "react";
import { createKeywordAlertAction, type AlertActionState } from "@/lib/actions/alerts";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ALERT_PRIORITIES } from "@/lib/constants";

export function AlertRuleForm() {
  const [state, formAction, pending] = useActionState<AlertActionState, FormData>(
    createKeywordAlertAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <Label htmlFor="label">Alert name</Label>
        <Input id="label" name="label" placeholder="Egypt LNG developments" required />
        <FieldError messages={state?.fieldErrors?.label} />
      </div>
      <div>
        <Label htmlFor="keyword">Keyword</Label>
        <Input id="keyword" name="keyword" placeholder="LNG" required />
        <FieldError messages={state?.fieldErrors?.keyword} />
      </div>
      <div>
        <Label htmlFor="minPriority">Minimum priority</Label>
        <select
          id="minPriority"
          name="minPriority"
          defaultValue="MEDIUM"
          className="h-10 w-full rounded-md border border-border bg-paper-raised px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
        >
          {ALERT_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm text-text-secondary">
        <input type="checkbox" name="emailEnabled" defaultChecked className="accent-gold-500" />
        Also email me
      </label>
      {state?.error ? <p className="text-sm text-risk-600">{state.error}</p> : null}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Creating…" : "Create alert"}
      </Button>
    </form>
  );
}
