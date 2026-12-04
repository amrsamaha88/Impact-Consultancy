import { z } from "zod";
import { SOURCE_TYPES, SOURCE_KINDS } from "@/lib/constants";

const sourceTypeValues = SOURCE_TYPES as unknown as [string, ...string[]];
const sourceKindValues = SOURCE_KINDS.map((k) => k.value) as [string, ...string[]];

export const sourceFormSchema = z.object({
  name: z.string().trim().min(2).max(160),
  sourceType: z.enum(sourceTypeValues),
  kind: z.enum(sourceKindValues),
  url: z.string().trim().url("Enter a valid URL"),
  rssUrl: z.string().trim().url().optional().or(z.literal("")),
  ingestMethod: z.enum(["RSS", "API", "MANUAL", "LICENSED_FEED"]),
  credibilityScore: z.coerce.number().int().min(0).max(100),
  priority: z.coerce.number().int().min(1).max(1000),
  isActive: z.boolean(),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});
export type SourceFormInput = z.infer<typeof sourceFormSchema>;

export const companyFormSchema = z.object({
  name: z.string().trim().min(2).max(160),
  ticker: z.string().trim().max(20).optional().or(z.literal("")),
  market: z.string().trim().max(80).optional().or(z.literal("")),
  isMonitored: z.boolean(),
});

export const personFormSchema = z.object({
  name: z.string().trim().min(2).max(160),
  position: z.string().trim().max(160).optional().or(z.literal("")),
  isMonitored: z.boolean(),
});
