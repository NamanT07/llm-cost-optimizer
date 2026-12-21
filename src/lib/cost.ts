import type { CostBreakdown, ModelPricing, WorkloadLine } from "./types";

const ONE_MILLION = 1_000_000;

/** Monthly list-price cost of one workload line, with no optimisations applied. */
export function baseMonthlyCost(
  line: WorkloadLine,
  model: ModelPricing,
): CostBreakdown {
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;

  const input = (inputTokens / ONE_MILLION) * model.inputPerMTok;
  const output = (outputTokens / ONE_MILLION) * model.outputPerMTok;

  return { input, output, total: input + output };
}
