import { describe, expect, it } from "vitest";
import { defaultLine, formatUSD, parseSavedWorkload } from "./workload";

describe("saved workload parsing", () => {
  it("restores a valid saved workload", () => {
    const line = { ...defaultLine(), requestsPerMonth: 1234 };
    const restored = parseSavedWorkload(JSON.stringify([line]));
    expect(restored).toEqual([line]);
  });

  it("falls back to the default for missing, broken or invalid data", () => {
    expect(parseSavedWorkload(null)).toHaveLength(1);
    expect(parseSavedWorkload("{not json")[0].modelId).toBe(
      defaultLine().modelId,
    );
    const badModel = [{ ...defaultLine(), modelId: "openai:removed-model" }];
    expect(parseSavedWorkload(JSON.stringify(badModel))[0].modelId).toBe(
      defaultLine().modelId,
    );
    const badShare = [{ ...defaultLine(), cachedPrefixShare: 5 }];
    expect(
      parseSavedWorkload(JSON.stringify(badShare))[0].cachedPrefixShare,
    ).toBe(0.75);
  });

  it("formats money for display", () => {
    expect(formatUSD(1234.5)).toBe("$1,235");
    expect(formatUSD(0.425)).toBe("$0.43");
  });
});
