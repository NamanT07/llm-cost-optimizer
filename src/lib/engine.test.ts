import { describe, expect, it } from "vitest";
import { MODELS } from "@/data/models";
import {
  analyzeLine,
  buildReport,
  cachedCost,
  DEFAULT_CATALOG,
  listCost,
  type Catalog,
} from "./engine";
import type {
  ModelPricing,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "./types";

// ---------------------------------------------------------------------------
// Test catalog with made-up, easy prices (the same numbers as our worked
// example), so these tests don't change when real prices change.
// ---------------------------------------------------------------------------
const big: ModelPricing = {
  id: "test:big",
  provider: "openai",
  name: "Big",
  tier: "flagship",
  inputPerMTok: 2,
  outputPerMTok: 8,
  cacheReadPerMTok: 0.5,
  batchDiscount: 0.5,
  batchStacksWithCache: true,
};
const mid: ModelPricing = {
  ...big,
  id: "test:mid",
  name: "Mid",
  tier: "mid",
  inputPerMTok: 0.4,
  outputPerMTok: 1.6,
  cacheReadPerMTok: 0.1,
};
const small: ModelPricing = {
  ...big,
  id: "test:small",
  name: "Small",
  tier: "small",
  inputPerMTok: 0.1,
  outputPerMTok: 0.4,
  cacheReadPerMTok: 0.025,
};

// Big is frontier for everything; Mid is strong for chat; Small is only good
// enough for classification, or when the user picks "cheapest".
const TIERS: Record<string, Partial<Record<TaskType, string>>> = {
  "test:big": { chat: "frontier", classification: "frontier" },
  "test:mid": { chat: "strong", classification: "strong" },
  "test:small": { chat: "basic", classification: "strong" },
};
const ALLOWED: Record<QualityRequirement, string[]> = {
  frontier: ["frontier"],
  good_enough: ["frontier", "strong"],
  cheapest: ["frontier", "strong", "basic"],
};
const tierOf = (id: string, task: TaskType) =>
  (TIERS[id]?.[task] ?? "basic") as "frontier" | "strong" | "basic";
const testCatalog: Catalog = {
  models: [big, mid, small],
  isGoodEnough: (id, task, quality) =>
    ALLOWED[quality].includes(tierOf(id, task)),
  tierOf,
};

// Support bot: 40k chats/month, 2,000 input tokens (75% repeated prompt), 300 output.
const supportBot: WorkloadLine = {
  id: "support",
  modelId: "test:big",
  requestsPerMonth: 40_000,
  avgInputTokens: 2_000,
  avgOutputTokens: 300,
  taskType: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.75,
  batchableShare: 0,
};

// Ticket tagging: 200k tickets/month, overnight, cheapest model that works.
const ticketTagging: WorkloadLine = {
  id: "tagging",
  modelId: "test:big",
  requestsPerMonth: 200_000,
  avgInputTokens: 400,
  avgOutputTokens: 20,
  taskType: "classification",
  quality: "cheapest",
  cachedPrefixShare: 0,
  batchableShare: 1,
};

function savedBy(result: ReturnType<typeof analyzeLine>, lever: string) {
  return result.steps.find((s) => s.lever === lever)!.saved;
}

describe("cost engine levers", () => {
  it("support bot: downgrade, then caching on the NEW model, then commitment", () => {
    const r = analyzeLine(supportBot, testCatalog);
    expect(r.currentCost).toBeCloseTo(256);
    expect(r.recommendedModel.id).toBe("test:mid");
    expect(r.steps[0].costAfter).toBeCloseTo(51.2); // downgrade
    expect(r.steps[1].costAfter).toBeCloseTo(33.2); // caching on Mid, not Big
    expect(savedBy(r, "batch")).toBe(0); // live chat can't wait
    expect(savedBy(r, "routing")).toBe(0); // only applies without a downgrade
    expect(r.optimisedCost).toBeCloseTo(26.56); // 20% commitment
  });

  it("ticket tagging: downgrade to the small model, then batch, then commitment", () => {
    const r = analyzeLine(ticketTagging, testCatalog);
    expect(r.currentCost).toBeCloseTo(192);
    expect(r.recommendedModel.id).toBe("test:small");
    expect(r.steps[0].costAfter).toBeCloseTo(9.6);
    expect(savedBy(r, "caching")).toBe(0); // nothing repeated
    expect(r.steps[2].costAfter).toBeCloseTo(4.8); // batch 50% off
    expect(r.optimisedCost).toBeCloseTo(3.84);
  });

  it("does not double-count: lever savings add up exactly to the total saving", () => {
    const report = buildReport([supportBot, ticketTagging], testCatalog);
    const leverTotal = Object.values(report.savingsByLever).reduce(
      (a, b) => a + b,
      0,
    );
    expect(report.currentMonthly).toBeCloseTo(448);
    expect(report.optimisedMonthly).toBeCloseTo(30.4);
    expect(report.monthlySavings).toBeCloseTo(417.6);
    expect(leverTotal).toBeCloseTo(report.monthlySavings);
    expect(report.annualSavings).toBeCloseTo(417.6 * 12);
  });

  it("respects 'must stay frontier': no downgrade, but routes easy requests", () => {
    const r = analyzeLine({ ...supportBot, quality: "frontier" }, testCatalog);
    expect(r.recommendedModel.id).toBe("test:big");
    expect(savedBy(r, "downgrade")).toBe(0);
    expect(r.steps[1].costAfter).toBeCloseTo(166); // caching on Big
    expect(r.routedTo?.id).toBe("test:small");
    // 70% stays on Big ($166 x 0.7) + 30% of traffic on Small ($8.30 x 0.3)
    expect(r.steps[3].costAfter).toBeCloseTo(118.69);
  });

  it("skips caching when cache writes would cost more than they save", () => {
    const pricyWrites: ModelPricing = {
      ...big,
      cacheWritePerMTok: 10,
      cacheWritesPerMonth: 1_440,
    };
    // Only 100 requests a month: every request is a cache write.
    const tiny = { ...supportBot, requestsPerMonth: 100 };
    expect(cachedCost(tiny, pricyWrites)).toBeGreaterThan(
      listCost(tiny, pricyWrites),
    );
    const r = analyzeLine(tiny, { ...testCatalog, models: [pricyWrites] });
    expect(savedBy(r, "caching")).toBe(0);
  });

  it("does not stack batch with caching when the provider doesn't allow it", () => {
    const noStack: ModelPricing = { ...big, batchStacksWithCache: false };
    const line = {
      ...supportBot,
      quality: "frontier" as const,
      batchableShare: 1,
    };
    const r = analyzeLine(line, { ...testCatalog, models: [noStack] });
    // Cached = $166, batch without caching = $256 x 0.5 = $128: takes the cheaper.
    expect(r.steps[2].costAfter).toBeCloseTo(128);
  });

  it("ranks the top-3 options by final cost, with tier and trade-off", () => {
    const r = analyzeLine(supportBot, testCatalog);
    expect(r.alternatives.map((a) => a.model.id)).toEqual(["test:mid"]);
    expect(r.alternatives[0].tier).toBe("strong");
    expect(r.alternatives[0].tradeOff).toMatch(/Lowest cost/);
    const cheapest = analyzeLine(ticketTagging, testCatalog).alternatives;
    expect(cheapest.map((a) => a.model.id)).toEqual(["test:small", "test:mid"]);
    expect(cheapest[1].tradeOff).toMatch(/vs cheapest/);
  });

  it("only applies the commitment discount when the line is already optimal", () => {
    const optimal: WorkloadLine = {
      ...ticketTagging,
      modelId: "test:small",
      batchableShare: 0,
    };
    const r = analyzeLine(optimal, testCatalog);
    expect(r.steps.slice(0, 4).every((s) => s.saved === 0)).toBe(true);
    expect(r.optimisedCost).toBeCloseTo(r.currentCost * 0.8);
    expect(r.reason).toMatch(/already the cheapest/);
  });
});

describe("cost engine on real model data", () => {
  it("never shows a negative saving and always adds up, for every model and task", () => {
    const tasks: TaskType[] = [
      "chat",
      "classification",
      "summarisation",
      "code",
      "rag",
      "agentic",
    ];
    const qualities: QualityRequirement[] = [
      "frontier",
      "good_enough",
      "cheapest",
    ];
    for (const model of MODELS) {
      for (const taskType of tasks) {
        for (const quality of qualities) {
          const r = analyzeLine(
            {
              ...supportBot,
              modelId: model.id,
              taskType,
              quality,
              batchableShare: 0.3,
            },
            DEFAULT_CATALOG,
          );
          const totalSaved = r.steps.reduce((a, s) => a + s.saved, 0);
          for (const s of r.steps)
            expect(s.saved).toBeGreaterThanOrEqual(-1e-9);
          expect(totalSaved).toBeCloseTo(r.currentCost - r.optimisedCost);
          expect(r.optimisedCost).toBeLessThanOrEqual(r.currentCost);
        }
      }
    }
  });
});
