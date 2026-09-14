"use client";

import { useActionState } from "react";
import { Input, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  createCompanyAction,
  createPersonAction,
  type DirectoryActionState,
} from "@/lib/actions/admin-directory";

export function QuickAddCompanyForm() {
  const [state, formAction, pending] = useActionState<DirectoryActionState, FormData>(
    createCompanyAction,
    undefined
  );
  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <div>
        <label className="text-xs font-medium text-text-secondary">Name</label>
        <Input name="name" required className="w-48" />
        <FieldError messages={state?.fieldErrors?.name} />
      </div>
      <div>
        <label className="text-xs font-medium text-text-secondary">Ticker</label>
        <Input name="ticker" className="w-28" />
      </div>
      <div>
        <label className="text-xs font-medium text-text-secondary">Market</label>
        <Input name="market" className="w-32" />
      </div>
      <label className="mb-2.5 flex items-center gap-1.5 text-sm text-text-secondary">
        <input type="checkbox" name="isMonitored" defaultChecked className="accent-gold-500" />
        Monitor
      </label>
      <Button type="submit" size="sm" disabled={pending}>
        Add company
      </Button>
    </form>
  );
}

export function QuickAddPersonForm() {
  const [state, formAction, pending] = useActionState<DirectoryActionState, FormData>(
    createPersonAction,
    undefined
  );
  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <div>
        <label className="text-xs font-medium text-text-secondary">Name</label>
        <Input name="name" required className="w-48" />
        <FieldError messages={state?.fieldErrors?.name} />
      </div>
      <div>
        <label className="text-xs font-medium text-text-secondary">Position</label>
        <Input name="position" className="w-48" />
      </div>
      <label className="mb-2.5 flex items-center gap-1.5 text-sm text-text-secondary">
        <input type="checkbox" name="isMonitored" defaultChecked className="accent-gold-500" />
        Monitor
      </label>
      <Button type="submit" size="sm" disabled={pending}>
        Add person
      </Button>
    </form>
  );
}
