import { describe, expect, it } from "vitest";
import { baseMonthlyCost } from "./cost";
import type { ModelPricing, WorkloadLine } from "./types";

// Example prices for testing only, not real provider prices.
const bigModel: ModelPricing = {
  id: "test:big",
  provider: "openai",
  name: "Big",
  tier: "flagship",
  inputPerMTok: 3,
  outputPerMTok: 15,
};

const supportBot: WorkloadLine = {
  id: "line-1",
  modelId: "test:big",
  requestsPerMonth: 40_000,
  avgInputTokens: 2_000,
  avgOutputTokens: 300,
  taskType: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.75,
  batchableShare: 0,
};

describe("baseMonthlyCost", () => {
  it("computes the support-bot example: $240 input + $180 output = $420", () => {
    const cost = baseMonthlyCost(supportBot, bigModel);
    expect(cost.input).toBeCloseTo(240);
    expect(cost.output).toBeCloseTo(180);
    expect(cost.total).toBeCloseTo(420);
  });

  it("returns zero cost for zero requests", () => {
    const cost = baseMonthlyCost(
      { ...supportBot, requestsPerMonth: 0 },
      bigModel,
    );
    expect(cost.total).toBe(0);
  });
});
