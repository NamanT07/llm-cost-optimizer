import { z } from "zod";
import { MODELS } from "@/data/models";
import type { WorkloadLine } from "./types";

/**
 * Validation for workload lines. Used for anything that comes from outside
 * the code: data saved in the browser (localStorage) and, later, LLM output.
 */
export const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  modelId: z.string().refine((id) => MODELS.some((m) => m.id === id), {
    message: "Unknown model",
  }),
  requestsPerMonth: z.number().int().min(0).max(10_000_000_000),
  avgInputTokens: z.number().int().min(0).max(2_000_000),
  avgOutputTokens: z.number().int().min(0).max(200_000),
  taskType: z.enum([
    "chat",
    "classification",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ]),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const WorkloadSchema = z.array(WorkloadLineSchema).min(1).max(20);

/** localStorage key. Bump the version if the shape of a line changes. */
export const STORAGE_KEY = "tokentrim.workload.v1";

function newId(): string {
  return crypto.randomUUID();
}

/** A sensible starting line: a mid-size support chatbot on a flagship model. */
export function defaultLine(): WorkloadLine {
  return {
    id: newId(),
    modelId: "openai:gpt-6.3-astra",
    requestsPerMonth: 40_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 300,
    taskType: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0.75,
    batchableShare: 0,
  };
}

export function emptyLine(): WorkloadLine {
  return { ...defaultLine(), id: newId() };
}

/**
 * Parse what was saved in the browser. Anything invalid (old format,
 * hand-edited, removed model) falls back to the default workload instead of
 * crashing the page.
 */
export function parseSavedWorkload(raw: string | null): WorkloadLine[] {
  if (!raw) return [defaultLine()];
  try {
    const result = WorkloadSchema.safeParse(JSON.parse(raw));
    return result.success ? result.data : [defaultLine()];
  } catch {
    return [defaultLine()];
  }
}

/** $1,234 or $0.42 */
export function formatUSD(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 10 ? 2 : 0,
  }).format(value);
}

export const TASK_LABELS: Record<WorkloadLine["taskType"], string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LABELS: Record<WorkloadLine["quality"], string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};
