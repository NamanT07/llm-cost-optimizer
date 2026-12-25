import type { ModelPricing } from "@/lib/types";

/**
 * Every model the cost engine knows about.
 * Prices: USD per 1M tokens, Standard tier, checked 2026-12-23/24.
 * Each number traces to an official page listed in PRICING_SOURCES.md.
 */

// How often a repeated prefix is written to the cache in a month,
// assuming steady traffic keeps the cache warm (see PRICING_SOURCES.md).
const WRITES_EVERY_30_MIN = 30 * 48; // OpenAI 30-minute cache: 1,440/month
const WRITES_EVERY_HOUR = 30 * 24; // Anthropic 1-hour cache: 720/month

export const MODELS: ModelPricing[] = [
  // ---- OpenAI ----
  {
    id: "openai:gpt-6.3-astra",
    provider: "openai",
    name: "GPT-6.3 Astra",
    tier: "flagship",
    inputPerMTok: 8,
    outputPerMTok: 40,
    cacheReadPerMTok: 0.4,
    cacheWritePerMTok: 10,
    cacheWritesPerMonth: WRITES_EVERY_30_MIN,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
  {
    id: "openai:gpt-6.2-sol",
    provider: "openai",
    name: "GPT-6.2 Sol",
    tier: "mid",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cacheReadPerMTok: 0.1,
    cacheWritePerMTok: 2.5,
    cacheWritesPerMonth: WRITES_EVERY_30_MIN,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
  {
    id: "openai:gpt-6.1-terra",
    provider: "openai",
    name: "GPT-6.1 Terra",
    tier: "mid",
    inputPerMTok: 1,
    outputPerMTok: 5,
    cacheReadPerMTok: 0.05,
    cacheWritePerMTok: 1.25,
    cacheWritesPerMonth: WRITES_EVERY_30_MIN,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
  {
    id: "openai:gpt-6-luna",
    provider: "openai",
    name: "GPT-6 Luna",
    tier: "small",
    inputPerMTok: 0.1,
    outputPerMTok: 0.5,
    cacheReadPerMTok: 0.01,
    cacheWritePerMTok: 0.125,
    cacheWritesPerMonth: WRITES_EVERY_30_MIN,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },

  // ---- Anthropic ----
  {
    id: "anthropic:claude-fable-5.2",
    provider: "anthropic",
    name: "Claude Fable 5.2",
    tier: "flagship",
    inputPerMTok: 8,
    outputPerMTok: 40,
    cacheReadPerMTok: 0.2,
    cacheWritePerMTok: 16,
    cacheWritesPerMonth: WRITES_EVERY_HOUR,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
  {
    id: "anthropic:claude-opus-5.6",
    provider: "anthropic",
    name: "Claude Opus 5.6",
    tier: "mid",
    inputPerMTok: 4,
    outputPerMTok: 20,
    cacheReadPerMTok: 0.2,
    cacheWritePerMTok: 8,
    cacheWritesPerMonth: WRITES_EVERY_HOUR,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
  {
    id: "anthropic:claude-sonnet-5.6",
    provider: "anthropic",
    name: "Claude Sonnet 5.6",
    tier: "mid",
    inputPerMTok: 2,
    outputPerMTok: 10,
    cacheReadPerMTok: 0.1,
    cacheWritePerMTok: 4,
    cacheWritesPerMonth: WRITES_EVERY_HOUR,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
  {
    id: "anthropic:claude-haiku-5.5",
    provider: "anthropic",
    name: "Claude Haiku 5.5",
    tier: "small",
    inputPerMTok: 0.1, // prompts up to 100k tokens
    outputPerMTok: 0.5,
    cacheReadPerMTok: 0.01,
    cacheWritePerMTok: 0.2,
    cacheWritesPerMonth: WRITES_EVERY_HOUR,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },

  // ---- Google ----
  {
    id: "google:gemini-4-carbon",
    provider: "google",
    name: "Gemini Carbon",
    tier: "flagship",
    inputPerMTok: 4,
    outputPerMTok: 20,
    cacheReadPerMTok: 0.2, // implicit caching: no write fee
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
  {
    id: "google:gemini-4-neon",
    provider: "google",
    name: "Gemini Neon",
    tier: "mid",
    inputPerMTok: 3,
    outputPerMTok: 15,
    cacheReadPerMTok: 0.15,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
  {
    id: "google:gemini-4-hydrogen",
    provider: "google",
    name: "Gemini Hydrogen",
    tier: "mid",
    inputPerMTok: 1.5,
    outputPerMTok: 7.5,
    cacheReadPerMTok: 0.075,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },
  {
    id: "google:gemini-3.5-flash-lite",
    provider: "google",
    name: "Gemini 3.5 Flash-Lite",
    tier: "small",
    inputPerMTok: 0.3,
    outputPerMTok: 2.5,
    cacheReadPerMTok: 0.03,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
  },

  // ---- Mistral ----
  {
    id: "mistral:mistral-large-4",
    provider: "mistral",
    name: "Mistral Large 4",
    tier: "flagship",
    inputPerMTok: 0.7,
    outputPerMTok: 2.1,
    cacheReadPerMTok: 0.07,
    batchDiscount: 0.5,
    batchStacksWithCache: false, // not stated by Mistral
  },
  {
    id: "mistral:mistral-5-flash",
    provider: "mistral",
    name: "Mistral 5 Flash",
    tier: "mid",
    inputPerMTok: 0.21,
    outputPerMTok: 0.6,
    cacheReadPerMTok: 0.025,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
  },
  {
    id: "mistral:mistral-5-nano",
    provider: "mistral",
    name: "Mistral 5 Nano",
    tier: "small",
    inputPerMTok: 0.105,
    outputPerMTok: 0.3,
    cacheReadPerMTok: 0.0125,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
  },

  // ---- DeepSeek (peak prices; no batch API) ----
  {
    id: "deepseek:deepseek-v4-pro",
    provider: "deepseek",
    name: "DeepSeek V4 Pro",
    tier: "flagship",
    inputPerMTok: 1.32,
    outputPerMTok: 3.96,
    cacheReadPerMTok: 0.044,
  },
  {
    id: "deepseek:deepseek-flash",
    provider: "deepseek",
    name: "DeepSeek Flash",
    tier: "small",
    inputPerMTok: 0.3,
    outputPerMTok: 1.2,
    cacheReadPerMTok: 0.006,
  },

  // ---- Groq (open-weight models) ----
  {
    id: "groq:gpt-oss-120b",
    provider: "groq",
    name: "gpt-oss-120b (Groq)",
    tier: "flagship",
    inputPerMTok: 0.33,
    outputPerMTok: 0.71,
    cacheReadPerMTok: 0.165,
    batchDiscount: 0.5,
    batchStacksWithCache: false, // Groq: batch does not stack with caching
  },
  {
    id: "groq:gpt-oss-20b",
    provider: "groq",
    name: "gpt-oss-20b (Groq)",
    tier: "small",
    inputPerMTok: 0.17,
    outputPerMTok: 0.36,
    cacheReadPerMTok: 0.085,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
  },
];

/** Look up a model by id. Throws if the id is unknown, so typos fail loudly. */
export function getModel(id: string): ModelPricing {
  const model = MODELS.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model id: ${id}`);
  return model;
}
