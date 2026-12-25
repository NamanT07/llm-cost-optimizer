export type Provider =
  "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq";

export type ModelTier = "flagship" | "mid" | "small";

export type TaskType =
  "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest";

/** Prices are USD per 1 million tokens. */
export interface ModelPricing {
  id: string; // e.g. "openai:gpt-x-mini"
  provider: Provider;
  name: string;
  tier: ModelTier;
  inputPerMTok: number;
  outputPerMTok: number;
  cacheReadPerMTok?: number; // undefined = provider has no caching
  cacheWritePerMTok?: number;
  /** How many times per month the repeated prefix is (re)written to the cache. */
  cacheWritesPerMonth?: number;
  batchDiscount?: number; // 0.5 means 50% off
  /** True if the provider also discounts cached tokens inside batch jobs. */
  batchStacksWithCache?: boolean;
}

/** Quality tier of a model for one task type (see MODEL_TIERS.md). */
export type QualityTier = "frontier" | "strong" | "basic";

/** One line of the user's workload, e.g. "support bot on model X". */
export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  cachedPrefixShare: number; // 0..1, part of input that repeats
  batchableShare: number; // 0..1, part of requests that can wait 24h
}

export interface CostBreakdown {
  input: number;
  output: number;
  total: number;
}
