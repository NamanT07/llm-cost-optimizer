import { MODELS } from "@/data/models";
import { meetsRequirement, tierFor } from "@/data/tiers";
import { baseMonthlyCost } from "./cost";
import type {
  ModelPricing,
  QualityRequirement,
  QualityTier,
  TaskType,
  WorkloadLine,
} from "./types";

/**
 * The cost engine. Pure functions only: same input, same output, no I/O.
 *
 * Levers are applied IN ORDER, each on the result of the previous one:
 *   1. downgrade  -> cheapest model that meets the quality requirement
 *   2. caching    -> repeated prefix billed at the cached price (on the NEW model)
 *   3. batch      -> share of requests that can wait 24h at the batch price
 *   4. routing    -> easy share of requests sent to the provider's smallest model
 *                    (only when the model was NOT downgraded)
 *   5. commitment -> Meterline's flat 20% off whatever is left
 * Because each lever starts from the previous result, the savings per lever
 * always add up exactly to the total saving: nothing is double-counted.
 */

export type Lever =
  "downgrade" | "caching" | "batch" | "routing" | "commitment";

export const LEVERS: Lever[] = [
  "downgrade",
  "caching",
  "batch",
  "routing",
  "commitment",
];

/** Meterline committed-capacity discount, from the brief. */
export const COMMITMENT_DISCOUNT = 0.2;

/**
 * Assumed share of requests that are "easy" enough for the smallest model
 * when routing. Judgment calls, documented in ARCHITECTURE.md:
 * chat has many trivial turns ("thanks", "what are your hours?"); code and
 * agentic work rarely do; classification is already handled by downgrade.
 */
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  chat: 0.3,
  rag: 0.2,
  summarisation: 0.2,
  code: 0.1,
  agentic: 0.1,
  classification: 0,
};

/** Where the engine gets its models and quality rules (swappable in tests). */
export interface Catalog {
  models: ModelPricing[];
  isGoodEnough: (
    modelId: string,
    task: TaskType,
    quality: QualityRequirement,
  ) => boolean;
  tierOf: (modelId: string, task: TaskType) => QualityTier;
}

export const DEFAULT_CATALOG: Catalog = {
  models: MODELS,
  isGoodEnough: meetsRequirement,
  tierOf: tierFor,
};

export interface Alternative {
  model: ModelPricing;
  /** Monthly cost on this model with every lever applied. */
  monthlyCost: number;
  tier: QualityTier;
  /** One short phrase on what you give up or gain with this option. */
  tradeOff: string;
}

export interface LeverStep {
  lever: Lever;
  /** Monthly cost after this lever. */
  costAfter: number;
  /** How much this lever saved per month (never negative). */
  saved: number;
}

export interface LineResult {
  lineId: string;
  currentModel: ModelPricing;
  recommendedModel: ModelPricing;
  /** Smallest model that takes the easy share, if routing was applied. */
  routedTo?: ModelPricing;
  currentCost: number;
  optimisedCost: number;
  steps: LeverStep[];
  /** Cheapest models that meet the requirement, fully optimised (max 3). */
  alternatives: Alternative[];
  reason: string;
}

export interface Report {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  savingsByLever: Record<Lever, number>;
}

const ONE_MILLION = 1_000_000;

/** Monthly cost at list price: no caching, no batch. */
export function listCost(line: WorkloadLine, model: ModelPricing): number {
  return baseMonthlyCost(line, model).total;
}

/**
 * Monthly cost when the repeated prefix is cached.
 * Some requests WRITE the prefix to the cache (paying the write price);
 * the rest READ it (paying the much cheaper cached price).
 */
export function cachedCost(line: WorkloadLine, model: ModelPricing): number {
  const list = listCost(line, model);
  if (model.cacheReadPerMTok === undefined || line.cachedPrefixShare <= 0) {
    return list;
  }
  const prefixTokens = line.avgInputTokens * line.cachedPrefixShare;
  const freshTokens = line.avgInputTokens - prefixTokens;

  // Can't write the cache more often than there are requests.
  const writes = Math.min(
    model.cacheWritesPerMonth ?? 0,
    line.requestsPerMonth,
  );
  const reads = line.requestsPerMonth - writes;
  const writePrice = model.cacheWritePerMTok ?? model.inputPerMTok;

  const input =
    (line.requestsPerMonth * freshTokens * model.inputPerMTok +
      reads * prefixTokens * model.cacheReadPerMTok +
      writes * prefixTokens * writePrice) /
    ONE_MILLION;
  const output =
    (line.requestsPerMonth * line.avgOutputTokens * model.outputPerMTok) /
    ONE_MILLION;
  return input + output;
}

/** Cost on one model after caching and batch (levers 2 and 3). */
function optimiseOnModel(line: WorkloadLine, model: ModelPricing) {
  const list = listCost(line, model);
  const afterCaching = Math.min(list, cachedCost(line, model));

  let afterBatch = afterCaching;
  const discount = model.batchDiscount ?? 0;
  if (discount > 0 && line.batchableShare > 0) {
    // If the provider doesn't discount cached tokens in batch jobs, the batch
    // share pays the cheaper of: cached (no batch) or batch (no caching).
    const batchShareCost = model.batchStacksWithCache
      ? afterCaching * (1 - discount)
      : Math.min(afterCaching, list * (1 - discount));
    const blended =
      (1 - line.batchableShare) * afterCaching +
      line.batchableShare * batchShareCost;
    afterBatch = Math.min(afterCaching, blended);
  }
  return { list, afterCaching, afterBatch };
}

function cheapestInProvider(
  current: ModelPricing,
  line: WorkloadLine,
  models: ModelPricing[],
): ModelPricing | undefined {
  return models
    .filter((m) => m.provider === current.provider && m.id !== current.id)
    .sort((a, b) => listCost(line, a) - listCost(line, b))
    .find((m) => listCost(line, m) < listCost(line, current));
}

/** Run all five levers on one workload line. */
export function analyzeLine(
  line: WorkloadLine,
  catalog: Catalog = DEFAULT_CATALOG,
): LineResult {
  const current = catalog.models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model id: ${line.modelId}`);

  const startCost = listCost(line, current);

  // Candidates: good enough for the task, and not dearer than today at list price.
  const candidates = catalog.models.filter(
    (m) =>
      m.id === current.id ||
      (catalog.isGoodEnough(m.id, line.taskType, line.quality) &&
        listCost(line, m) <= startCost),
  );

  // 1. Downgrade: pick the candidate that ends up cheapest after caching + batch.
  const recommended = candidates.reduce((best, m) =>
    optimiseOnModel(line, m).afterBatch < optimiseOnModel(line, best).afterBatch
      ? m
      : best,
  );
  const onRecommended = optimiseOnModel(line, recommended);
  const afterDowngrade = onRecommended.list;
  // 2 + 3. Caching, then batch, on the recommended model.
  const { afterCaching, afterBatch } = onRecommended;

  // 4. Routing: only if we kept the current model.
  let afterRouting = afterBatch;
  let routedTo: ModelPricing | undefined;
  const easyShare = ROUTING_EASY_SHARE[line.taskType];
  if (recommended.id === current.id && easyShare > 0) {
    const small = cheapestInProvider(current, line, catalog.models);
    if (small) {
      const routed =
        (1 - easyShare) * afterBatch +
        easyShare * optimiseOnModel(line, small).afterBatch;
      if (routed < afterBatch) {
        afterRouting = routed;
        routedTo = small;
      }
    }
  }

  // 5. Commitment: flat discount on what's left.
  const afterCommitment = afterRouting * (1 - COMMITMENT_DISCOUNT);

  const costs = [
    startCost,
    afterDowngrade,
    afterCaching,
    afterBatch,
    afterRouting,
    afterCommitment,
  ];
  const steps: LeverStep[] = LEVERS.map((lever, i) => ({
    lever,
    costAfter: costs[i + 1],
    saved: costs[i] - costs[i + 1],
  }));

  const ranked = catalog.models
    .filter(
      (m) =>
        m.id !== current.id &&
        catalog.isGoodEnough(m.id, line.taskType, line.quality),
    )
    .map((m) => ({
      model: m,
      monthlyCost:
        optimiseOnModel(line, m).afterBatch * (1 - COMMITMENT_DISCOUNT),
      tier: catalog.tierOf(m.id, line.taskType),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3);
  const alternatives: Alternative[] = ranked.map((alt, i) => ({
    ...alt,
    tradeOff: describeTradeOff(alt, ranked[0].monthlyCost, i === 0, line),
  }));

  return {
    lineId: line.id,
    currentModel: current,
    recommendedModel: recommended,
    routedTo,
    currentCost: startCost,
    optimisedCost: afterCommitment,
    steps,
    alternatives,
    reason: explain(line, current, recommended, routedTo),
  };
}

/** Short, factual trade-off for the top-3 comparison table. */
export function describeTradeOff(
  alt: { model: ModelPricing; monthlyCost: number; tier: QualityTier },
  cheapestCost: number,
  isCheapest: boolean,
  line: WorkloadLine,
): string {
  const parts: string[] = [];
  parts.push(
    isCheapest
      ? "Lowest cost"
      : `+$${Math.round(alt.monthlyCost - cheapestCost).toLocaleString("en-US")}/mo vs cheapest`,
  );
  if (alt.tier === "frontier") parts.push("highest quality tier");
  if (line.batchableShare > 0 && !alt.model.batchDiscount) {
    parts.push("no batch discount");
  }
  if (line.cachedPrefixShare > 0 && alt.model.cacheReadPerMTok === undefined) {
    parts.push("no prompt caching");
  }
  if (alt.model.provider === "groq") parts.push("open-weight model");
  if (alt.model.provider !== line.modelId.split(":")[0]) {
    parts.push("new provider to integrate");
  }
  return parts.join("; ");
}

function explain(
  line: WorkloadLine,
  current: ModelPricing,
  recommended: ModelPricing,
  routedTo?: ModelPricing,
): string {
  if (recommended.id !== current.id) {
    return `${recommended.name} meets your quality bar for ${line.taskType} at a lower cost than ${current.name}.`;
  }
  if (routedTo) {
    return `Keep ${current.name} for hard requests and send the easy ${Math.round(
      ROUTING_EASY_SHARE[line.taskType] * 100,
    )}% to ${routedTo.name}.`;
  }
  return `${current.name} is already the cheapest model that meets your quality bar for ${line.taskType}.`;
}

/** Run the engine on every workload line and add up the totals. */
export function buildReport(
  lines: WorkloadLine[],
  catalog: Catalog = DEFAULT_CATALOG,
): Report {
  const results = lines.map((line) => analyzeLine(line, catalog));
  const currentMonthly = sum(results.map((r) => r.currentCost));
  const optimisedMonthly = sum(results.map((r) => r.optimisedCost));
  const savingsByLever = Object.fromEntries(
    LEVERS.map((lever) => [
      lever,
      sum(results.map((r) => r.steps.find((s) => s.lever === lever)!.saved)),
    ]),
  ) as Record<Lever, number>;

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings: currentMonthly - optimisedMonthly,
    annualSavings: (currentMonthly - optimisedMonthly) * 12,
    savingsByLever,
  };
}

function sum(values: number[]): number {
  return values.reduce((total, v) => total + v, 0);
}
