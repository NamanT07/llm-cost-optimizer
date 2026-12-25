import { describe, expect, it } from "vitest";
import { getModel, MODELS } from "./models";
import { BASE_TIERS, meetsRequirement, tierFor } from "./tiers";
import type { TaskType } from "@/lib/types";

const TASKS: TaskType[] = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];

describe("model pricing data", () => {
  it("has valid, positive prices for every model", () => {
    for (const m of MODELS) {
      expect(m.inputPerMTok, m.id).toBeGreaterThan(0);
      expect(m.outputPerMTok, m.id).toBeGreaterThanOrEqual(m.inputPerMTok);
      if (m.cacheReadPerMTok !== undefined) {
        expect(m.cacheReadPerMTok, m.id).toBeLessThan(m.inputPerMTok);
      }
      if (m.batchDiscount !== undefined) {
        expect(m.batchDiscount, m.id).toBeGreaterThan(0);
        expect(m.batchDiscount, m.id).toBeLessThan(1);
      }
    }
  });

  it("has unique ids and covers all six providers", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    const providers = new Set(MODELS.map((m) => m.provider));
    expect(providers.size).toBe(6);
  });

  it("throws on an unknown model id", () => {
    expect(() => getModel("openai:does-not-exist")).toThrow();
  });
});

describe("quality tiers", () => {
  it("has a tier for every model and every task type", () => {
    for (const m of MODELS) {
      expect(BASE_TIERS[m.id], m.id).toBeDefined();
      for (const task of TASKS) {
        expect(["frontier", "strong", "basic"]).toContain(tierFor(m.id, task));
      }
    }
  });

  it("applies task rules: classification promotes, code demotes weak models", () => {
    // Luna is basic overall but good enough for classification.
    expect(tierFor("openai:gpt-6-luna", "chat")).toBe("basic");
    expect(tierFor("openai:gpt-6-luna", "classification")).toBe("strong");
    // DeepSeek Flash (index 40) is strong for chat but not for code.
    expect(tierFor("deepseek:deepseek-flash", "chat")).toBe("strong");
    expect(tierFor("deepseek:deepseek-flash", "code")).toBe("basic");
  });

  it("maps quality requirements to allowed tiers", () => {
    expect(meetsRequirement("openai:gpt-6.1-terra", "chat", "frontier")).toBe(
      false,
    );
    expect(
      meetsRequirement("openai:gpt-6.1-terra", "chat", "good_enough"),
    ).toBe(true);
    expect(meetsRequirement("openai:gpt-6-luna", "chat", "cheapest")).toBe(
      true,
    );
  });
});
