"use client";

import { useActionState } from "react";
import {
  updateProfileAction,
  changePasswordAction,
  updateEmailPreferencesAction,
  type SettingsActionState,
} from "@/lib/actions/settings";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PERSONAS } from "@/lib/constants";

export function ProfileForm({
  defaultName,
  defaultJobTitle,
  defaultCompany,
  defaultPersona,
}: {
  defaultName: string;
  defaultJobTitle: string;
  defaultCompany: string;
  defaultPersona: string;
}) {
  const [state, formAction, pending] = useActionState<SettingsActionState, FormData>(
    updateProfileAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" defaultValue={defaultName} required />
        <FieldError messages={state?.fieldErrors?.name} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="jobTitle">Job title</Label>
          <Input id="jobTitle" name="jobTitle" defaultValue={defaultJobTitle} />
        </div>
        <div>
          <Label htmlFor="company">Company</Label>
          <Input id="company" name="company" defaultValue={defaultCompany} />
        </div>
      </div>
      <div>
        <Label htmlFor="persona">Role</Label>
        <select
          id="persona"
          name="persona"
          defaultValue={defaultPersona}
          className="h-10 w-full rounded-md border border-border bg-paper-raised px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500 sm:max-w-xs"
        >
          {PERSONAS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
      {state?.success ? <p className="text-sm text-opp-600">{state.success}</p> : null}
      {state?.error ? <p className="text-sm text-risk-600">{state.error}</p> : null}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction, pending] = useActionState<SettingsActionState, FormData>(
    changePasswordAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="currentPassword">Current password</Label>
        <Input id="currentPassword" name="currentPassword" type="password" required />
        <FieldError messages={state?.fieldErrors?.currentPassword} />
      </div>
      <div>
        <Label htmlFor="newPassword">New password</Label>
        <Input id="newPassword" name="newPassword" type="password" required />
        <FieldError messages={state?.fieldErrors?.newPassword} />
      </div>
      <div>
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <Input id="confirmPassword" name="confirmPassword" type="password" required />
        <FieldError messages={state?.fieldErrors?.confirmPassword} />
      </div>
      {state?.success ? <p className="text-sm text-opp-600">{state.success}</p> : null}
      {state?.error ? <p className="text-sm text-risk-600">{state.error}</p> : null}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Updating…" : "Change password"}
      </Button>
    </form>
  );
}

export function EmailPreferencesForm({
  dailyBrief,
  alertEmails,
}: {
  dailyBrief: boolean;
  alertEmails: boolean;
}) {
  return (
    <form action={updateEmailPreferencesAction} className="space-y-3">
      <label className="flex items-center gap-2 text-sm text-text-primary">
        <input
          type="checkbox"
          name="isDailyBriefEnabled"
          defaultChecked={dailyBrief}
          className="accent-gold-500"
        />
        Daily Egypt Business Brief email
      </label>
      <label className="flex items-center gap-2 text-sm text-text-primary">
        <input
          type="checkbox"
          name="isAlertEmailEnabled"
          defaultChecked={alertEmails}
          className="accent-gold-500"
        />
        Alert emails
      </label>
      <Button type="submit" size="sm">
        Save preferences
      </Button>
    </form>
  );
}
