import { z } from "zod";
import { PERSONAS } from "@/lib/constants";

const personaValues = PERSONAS.map((p) => p.value) as [string, ...string[]];

export const onboardingSchema = z.object({
  jobTitle: z.string().trim().max(120).optional().or(z.literal("")),
  persona: z.enum(personaValues),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  countryId: z.string().min(1, "Select your country"),
  industryId: z.string().min(1, "Select your industry"),
  interestIndustryIds: z.array(z.string()).max(15).default([]),
  interestCountryIds: z.array(z.string()).max(15).default([]),
  topics: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  watchCompanyIds: z.array(z.string()).max(30).default([]),
  watchPersonIds: z.array(z.string()).max(30).default([]),
});
export type OnboardingInput = z.infer<typeof onboardingSchema>;
