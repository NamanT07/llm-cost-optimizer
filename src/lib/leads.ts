import { z } from "zod";

export const SPEND_BANDS = [
  "Under $500/mo",
  "$500–$5,000/mo",
  "$5,000–$50,000/mo",
  "Over $50,000/mo",
] as const;

export const LEAD_KINDS = ["save_report", "call", "price_alert"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];

/** Validation for the lead form, shared by the browser and the server. */
export const LeadSchema = z.object({
  reportId: z.string().regex(/^[0-9A-Za-z]{10}$/),
  email: z.email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.enum(SPEND_BANDS).optional(),
  kind: z.enum(LEAD_KINDS),
});

export type Lead = z.infer<typeof LeadSchema>;

/** Which lead form to show, based on the savings (rules from the brief). */
export function leadKindFor(monthlySavings: number): LeadKind {
  if (monthlySavings >= 1000) return "call";
  if (monthlySavings < 50) return "price_alert";
  return "save_report";
}
