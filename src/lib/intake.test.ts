import { describe, expect, it } from "vitest";
import { buildSystemPrompt, parseIntakeOutput } from "./intake";

const goodLine = {
  modelId: "openai:gpt-6.3-astra",
  requestsPerMonth: 40000,
  avgInputTokens: 2000,
  avgOutputTokens: 300,
  taskType: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.75,
  batchableShare: 0,
  inferred: ["avgOutputTokens", "cachedPrefixShare"],
};

let n = 0;
const fixedId = () => `id-${++n}`;

describe("LLM output validation (intake)", () => {
  it("accepts valid output, including a ```json code fence, and keeps inferred fields", () => {
    const raw =
      "```json\n" + JSON.stringify({ lines: [goodLine], notes: "" }) + "\n```";
    const outcome = parseIntakeOutput(raw, fixedId);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    const [line] = outcome.result.lines;
    expect(line.modelId).toBe("openai:gpt-6.3-astra");
    expect(line).not.toHaveProperty("inferred");
    expect(outcome.result.inferred[line.id]).toEqual([
      "avgOutputTokens",
      "cachedPrefixShare",
    ]);
  });

  it("rejects text that isn't JSON", () => {
    const outcome = parseIntakeOutput(
      "Sure! Here is your workload: GPT, 40k/month",
    );
    expect(outcome).toEqual({
      ok: false,
      error: "The AI reply was not valid JSON.",
    });
  });

  it("rejects unknown model ids, out-of-range values and missing fields", () => {
    const bad = [
      { ...goodLine, modelId: "openai:gpt-99-imaginary" },
      { ...goodLine, cachedPrefixShare: 75 }, // percent instead of fraction
      { ...goodLine, requestsPerMonth: -5 },
      { ...goodLine, taskType: "poetry" },
      { modelId: "openai:gpt-6.3-astra" }, // missing everything else
    ];
    for (const line of bad) {
      const outcome = parseIntakeOutput(JSON.stringify({ lines: [line] }));
      expect(outcome.ok, JSON.stringify(line)).toBe(false);
    }
  });

  it("treats an empty result as 'no workload found' so the form takes over", () => {
    const outcome = parseIntakeOutput(
      JSON.stringify({ lines: [], notes: "No workload found." }),
    );
    expect(outcome.ok).toBe(false);
  });

  it("lists every known model id with its tier, and tells the model how to map unlisted models", () => {
    const prompt = buildSystemPrompt();
    expect(prompt).toContain("groq:gpt-oss-20b (gpt-oss-20b (Groq), small)");
    expect(prompt).toContain("openai:gpt-6.3-astra (GPT-6.3 Astra, flagship)");
    // Regression: "GPT-4o" was mapped to the most expensive flagship, inflating savings.
    expect(prompt).toMatch(/never just to the newest flagship/);
    expect(prompt).toMatch(/GPT-4o/);
  });
});
