import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Create your account" };

export default function RegisterPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-text-primary">
        Create your account
      </h1>
      <p className="mt-1 mb-6 text-sm text-text-secondary">
        Get your Egypt Business Intelligence Brief — personalized to your role and interests.
      </p>
      <RegisterForm />
    </div>
  );
}
