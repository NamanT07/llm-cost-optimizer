import { describe, expect, it } from "vitest";
import { leadKindFor, LeadSchema } from "./leads";
import { isValidReportId, newReportId } from "./reportId";

const valid = {
  reportId: "aZ3k9QpL2x",
  email: "dev@example.com",
  kind: "save_report" as const,
};

describe("lead form validation", () => {
  it("accepts a valid lead, with or without optional fields", () => {
    expect(LeadSchema.safeParse(valid).success).toBe(true);
    expect(
      LeadSchema.safeParse({ ...valid, company: "Acme", role: "CTO" }).success,
    ).toBe(true);
  });

  it("rejects bad emails, over-long fields and unknown kinds", () => {
    expect(
      LeadSchema.safeParse({ ...valid, email: "not-an-email" }).success,
    ).toBe(false);
    expect(
      LeadSchema.safeParse({ ...valid, company: "x".repeat(101) }).success,
    ).toBe(false);
    expect(LeadSchema.safeParse({ ...valid, kind: "spam" }).success).toBe(
      false,
    );
    expect(LeadSchema.safeParse({ ...valid, reportId: "../etc" }).success).toBe(
      false,
    );
  });

  it("offers a call above $1,000/mo savings and price alerts below $50/mo", () => {
    expect(leadKindFor(1500)).toBe("call");
    expect(leadKindFor(200)).toBe("save_report");
    expect(leadKindFor(10)).toBe("price_alert");
  });
});

describe("report ids", () => {
  it("are 10 random letters/digits and unique", () => {
    const ids = Array.from({ length: 1000 }, () => newReportId());
    expect(ids.every(isValidReportId)).toBe(true);
    expect(new Set(ids).size).toBe(1000);
  });
});
