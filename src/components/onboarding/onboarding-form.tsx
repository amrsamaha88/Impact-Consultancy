"use client";

import { useActionState } from "react";
import {
  completeOnboardingAction,
  type OnboardingActionState,
} from "@/lib/actions/onboarding";
import { Input, Label, Textarea, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PERSONAS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface Option {
  id: string;
  name: string;
}

export function OnboardingForm({
  countries,
  industries,
  companies,
  people,
  defaultName,
}: {
  countries: Option[];
  industries: Option[];
  companies: Option[];
  people: Option[];
  defaultName: string;
}) {
  const [state, formAction, pending] = useActionState<OnboardingActionState, FormData>(
    completeOnboardingAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>About you</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Your role</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PERSONAS.map((p, idx) => (
                <label
                  key={p.value}
                  className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm has-[:checked]:border-gold-500 has-[:checked]:bg-gold-100/60"
                >
                  <input
                    type="radio"
                    name="persona"
                    value={p.value}
                    defaultChecked={idx === 0}
                    className="accent-gold-500"
                    required
                  />
                  {p.label}
                </label>
              ))}
            </div>
            <FieldError messages={state?.fieldErrors?.persona} />
          </div>

          <div>
            <Label htmlFor="jobTitle">Job title</Label>
            <Input id="jobTitle" name="jobTitle" placeholder="e.g. CFO" defaultValue="" />
          </div>
          <div>
            <Label htmlFor="company">Company / organization</Label>
            <Input id="company" name="company" placeholder="e.g. Nile Capital Partners" />
          </div>

          <div>
            <Label htmlFor="countryId">Country</Label>
            <select
              id="countryId"
              name="countryId"
              required
              className="h-10 w-full rounded-md border border-border bg-paper-raised px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
              defaultValue={countries.find((c) => c.name === "Egypt")?.id ?? ""}
            >
              <option value="" disabled>
                Select a country
              </option>
              {countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <FieldError messages={state?.fieldErrors?.countryId} />
          </div>
          <div>
            <Label htmlFor="industryId">Industry</Label>
            <select
              id="industryId"
              name="industryId"
              required
              className="h-10 w-full rounded-md border border-border bg-paper-raised px-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
              defaultValue=""
            >
              <option value="" disabled>
                Select your industry
              </option>
              {industries.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
            <FieldError messages={state?.fieldErrors?.industryId} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sectors you care about</CardTitle>
        </CardHeader>
        <CardContent>
          <CheckboxGrid name="interestIndustryIds" options={industries} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Countries you track</CardTitle>
        </CardHeader>
        <CardContent>
          <CheckboxGrid name="interestCountryIds" options={countries} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Topics to monitor</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            name="topics"
            rows={2}
            placeholder="Comma-separated, e.g. LNG, interest rates, Suez Canal, privatization"
          />
          <p className="mt-1.5 text-xs text-text-muted">
            Free-text topics — used to prioritize your feed and available as alert triggers.
          </p>
        </CardContent>
      </Card>

      {companies.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Companies to monitor</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckboxGrid name="watchCompanyIds" options={companies} />
          </CardContent>
        </Card>
      )}

      {people.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>People to monitor</CardTitle>
          </CardHeader>
          <CardContent>
            <CheckboxGrid name="watchPersonIds" options={people} />
          </CardContent>
        </Card>
      )}

      {state?.error ? (
        <p className="rounded-md bg-risk-100 px-3 py-2 text-sm text-risk-700">{state.error}</p>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Setting up your brief…" : "Start my intelligence feed"}
        </Button>
      </div>
      <p className="sr-only">Signed in as {defaultName}</p>
    </form>
  );
}

function CheckboxGrid({ name, options }: { name: string; options: Option[] }) {
  return (
    <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto scrollbar-thin sm:grid-cols-3">
      {options.map((opt) => (
        <label
          key={opt.id}
          className={cn(
            "flex cursor-pointer items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-sm",
            "has-[:checked]:border-gold-500 has-[:checked]:bg-gold-100/60"
          )}
        >
          <input type="checkbox" name={name} value={opt.id} className="accent-gold-500" />
          <span className="truncate">{opt.name}</span>
        </label>
      ))}
    </div>
  );
}
