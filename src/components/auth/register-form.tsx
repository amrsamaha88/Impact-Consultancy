"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction, type AuthActionState } from "@/lib/actions/auth";
import { Input, Label, FieldError } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    registerAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" required placeholder="Nadia El-Sayed" autoComplete="name" />
        <FieldError messages={state?.fieldErrors?.name} />
      </div>
      <div>
        <Label htmlFor="email">Work email</Label>
        <Input id="email" name="email" type="email" required placeholder="you@company.com" autoComplete="email" />
        <FieldError messages={state?.fieldErrors?.email} />
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          placeholder="At least 10 characters"
          autoComplete="new-password"
        />
        <FieldError messages={state?.fieldErrors?.password} />
      </div>
      {state?.error ? (
        <p className="rounded-md bg-risk-100 px-3 py-2 text-sm text-risk-700">{state.error}</p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-center text-xs text-text-muted">
        By continuing you agree to the{" "}
        <Link href="/terms" className="underline">Terms</Link> and{" "}
        <Link href="/privacy" className="underline">Privacy Policy</Link>.
      </p>
      <p className="text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-gold-600 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
