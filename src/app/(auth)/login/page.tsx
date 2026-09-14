import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-text-primary">Sign in</h1>
      <p className="mt-1 mb-6 text-sm text-text-secondary">
        Access your Egypt business intelligence brief.
      </p>
      <LoginForm next={next} />
    </div>
  );
}
