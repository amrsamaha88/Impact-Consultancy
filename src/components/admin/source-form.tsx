"use client";

import { useActionState } from "react";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SOURCE_TYPES, SOURCE_KINDS } from "@/lib/constants";
import {
  createSourceAction,
  updateSourceAction,
  type SourceActionState,
} from "@/lib/actions/admin-sources";
import type { Source } from "@prisma/client";

export function SourceForm({ source }: { source?: Source }) {
  const action = source
    ? (state: SourceActionState, formData: FormData) => updateSourceAction(source.id, state, formData)
    : createSourceAction;
  const [state, formAction, pending] = useActionState<SourceActionState, FormData>(action, undefined);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={source?.name} required />
        <FieldError messages={state?.fieldErrors?.name} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="sourceType">Source type</Label>
          <select
            id="sourceType"
            name="sourceType"
            defaultValue={source?.sourceType ?? "SECONDARY"}
            className="h-10 w-full rounded-md border border-border bg-paper-raised px-3 text-sm"
          >
            {SOURCE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="kind">Kind</Label>
          <select
            id="kind"
            name="kind"
            defaultValue={source?.kind ?? "NEWSPAPER"}
            className="h-10 w-full rounded-md border border-border bg-paper-raised px-3 text-sm"
          >
            {SOURCE_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <Label htmlFor="url">Website URL</Label>
        <Input id="url" name="url" type="url" defaultValue={source?.url} required />
        <FieldError messages={state?.fieldErrors?.url} />
      </div>
      <div>
        <Label htmlFor="rssUrl">RSS feed URL (optional)</Label>
        <Input id="rssUrl" name="rssUrl" type="url" defaultValue={source?.rssUrl ?? ""} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="ingestMethod">Ingestion method</Label>
          <select
            id="ingestMethod"
            name="ingestMethod"
            defaultValue={source?.ingestMethod ?? "MANUAL"}
            className="h-10 w-full rounded-md border border-border bg-paper-raised px-3 text-sm"
          >
            <option value="MANUAL">Manual</option>
            <option value="RSS">RSS</option>
            <option value="API">API</option>
            <option value="LICENSED_FEED">Licensed feed</option>
          </select>
        </div>
        <div>
          <Label htmlFor="credibilityScore">Credibility (0-100)</Label>
          <Input
            id="credibilityScore"
            name="credibilityScore"
            type="number"
            min={0}
            max={100}
            defaultValue={source?.credibilityScore ?? 70}
          />
        </div>
        <div>
          <Label htmlFor="priority">Priority (lower = higher)</Label>
          <Input id="priority" name="priority" type="number" min={1} defaultValue={source?.priority ?? 100} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-text-primary">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={source?.isActive ?? true}
          className="accent-gold-500"
        />
        Active
      </label>
      <div>
        <Label htmlFor="notes">Notes</Label>
        <Input id="notes" name="notes" defaultValue={source?.notes ?? ""} />
      </div>
      {state?.error ? <p className="text-sm text-risk-600">{state.error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : source ? "Save source" : "Create source"}
      </Button>
    </form>
  );
}
