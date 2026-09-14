import { z } from "zod";
import { PERSONAS } from "@/lib/constants";

const personaValues = PERSONAS.map((p) => p.value) as [string, ...string[]];

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  jobTitle: z.string().trim().max(120).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  persona: z.enum(personaValues),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(10, "Use at least 10 characters")
      .refine((v) => /[a-zA-Z]/.test(v) && /[0-9]/.test(v), {
        message: "Use at least one letter and one number",
      }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });
