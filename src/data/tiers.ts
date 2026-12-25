import type { QualityRequirement, QualityTier, TaskType } from "@/lib/types";

/**
 * Quality tiers per task type. The reasoning and sources are in MODEL_TIERS.md.
 *
 * Step 1: every model gets a BASE tier from its Artificial Analysis
 *         Intelligence Index (v5.1.1, checked 2026-12-25):
 *           >= 55 -> frontier, 35-54 -> strong, < 35 -> basic.
 *         Models without a current score get a judgment tier (marked below).
 * Step 2: TASK RULES adjust the base tier, because some tasks are easier
 *         (classification) or harder (code, agentic) than the index average.
 */

interface BaseTier {
  /** Artificial Analysis Intelligence Index, or null if not scored. */
  intelligenceIndex: number | null;
  /** Base tier. For unscored models this is a judgment call. */
  base: QualityTier;
}

export const BASE_TIERS: Record<string, BaseTier> = {
  "openai:gpt-6.3-astra": { intelligenceIndex: 61, base: "frontier" },
  "openai:gpt-6.2-sol": { intelligenceIndex: 54, base: "strong" },
  "openai:gpt-6.1-terra": { intelligenceIndex: 47, base: "strong" },
  "openai:gpt-6-luna": { intelligenceIndex: 24, base: "basic" },

  "anthropic:claude-fable-5.2": { intelligenceIndex: 62, base: "frontier" },
  "anthropic:claude-opus-5.6": { intelligenceIndex: 65, base: "frontier" },
  "anthropic:claude-sonnet-5.6": { intelligenceIndex: 59, base: "frontier" },
  "anthropic:claude-haiku-5.5": { intelligenceIndex: 34, base: "basic" },

  "google:gemini-4-carbon": { intelligenceIndex: 55, base: "frontier" },
  "google:gemini-4-neon": { intelligenceIndex: 59, base: "frontier" },
  "google:gemini-4-hydrogen": { intelligenceIndex: 51, base: "strong" },
  "google:gemini-3.5-flash-lite": { intelligenceIndex: null, base: "basic" }, // judgment

  "mistral:mistral-large-4": { intelligenceIndex: 24, base: "basic" },
  "mistral:mistral-5-flash": { intelligenceIndex: 37, base: "strong" },
  "mistral:mistral-5-nano": { intelligenceIndex: 34, base: "basic" },

  "deepseek:deepseek-v4-pro": { intelligenceIndex: null, base: "strong" }, // judgment
  "deepseek:deepseek-flash": { intelligenceIndex: 40, base: "strong" },

  "groq:gpt-oss-120b": { intelligenceIndex: null, base: "basic" }, // judgment
  "groq:gpt-oss-20b": { intelligenceIndex: null, base: "basic" }, // judgment
};

const ORDER: QualityTier[] = ["basic", "strong", "frontier"];

function promote(tier: QualityTier): QualityTier {
  return ORDER[Math.min(ORDER.indexOf(tier) + 1, ORDER.length - 1)];
}

/** Quality tier of a model for one task type. */
export function tierFor(modelId: string, task: TaskType): QualityTier {
  const entry = BASE_TIERS[modelId];
  if (!entry) throw new Error(`No tier data for model: ${modelId}`);
  const { base, intelligenceIndex: score } = entry;

  switch (task) {
    case "classification":
      // Easy, short-answer task: every model moves up one tier.
      return promote(base);
    case "summarisation":
      // Mostly easy: basic models scoring at least 30 are good enough.
      return base === "basic" && score !== null && score >= 30
        ? "strong"
        : base;
    case "code":
    case "agentic":
      // Hard, multi-step tasks: weaker strong models and unscored models drop.
      if (score === null) return "basic";
      return base === "strong" && score < 45 ? "basic" : base;
    case "chat":
    case "rag":
      return base;
  }
}

/** Which tiers satisfy each quality requirement from the form. */
const ALLOWED: Record<QualityRequirement, QualityTier[]> = {
  frontier: ["frontier"],
  good_enough: ["frontier", "strong"],
  cheapest: ["frontier", "strong", "basic"],
};

/** True if the model is good enough for this task at this quality requirement. */
export function meetsRequirement(
  modelId: string,
  task: TaskType,
  quality: QualityRequirement,
): boolean {
  return ALLOWED[quality].includes(tierFor(modelId, task));
}
