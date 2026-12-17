import { describe, expect, it } from "vitest";

import { newRuleDefaults, ruleProblems } from "@/lib/comment-rules";

const xRule = () => ({
  ...newRuleDefaults(),
  platforms: ["x" as const],
  trigger: "mention" as const,
  limits: { max_per_hour: 5, delay_seconds: [60, 300] as [number, number], max_replies_per_interaction: 1 },
});

describe("comment rules", () => {
  it("start in review mode", () => {
    expect(newRuleDefaults().approval).toBe("review");
    expect(ruleProblems(newRuleDefaults())).toEqual([]);
  });

  it("accept an X rule for people who engaged first, replying once", () => {
    expect(ruleProblems(xRule())).toEqual([]);
    expect(ruleProblems({ ...xRule(), trigger: "reply" })).toEqual([]);
  });

  it("refuse X rules that would start a conversation", () => {
    expect(ruleProblems({ ...xRule(), trigger: "comment" })).toHaveLength(1);
  });

  it("refuse keyword triggers on X", () => {
    expect(
      ruleProblems({ ...xRule(), match: { type: "keyword", keywords: ["price"] } }),
    ).toEqual(["On X, Murmur does not reply to people because of keywords."]);
  });

  it("refuse more than one reply to an X interaction", () => {
    const rule = xRule();
    rule.limits.max_replies_per_interaction = 2;
    expect(ruleProblems(rule)).toHaveLength(1);
    expect(
      ruleProblems({ ...rule, limits: { max_per_hour: 5, delay_seconds: [60, 300] } }),
    ).toHaveLength(1);
  });

  it("keep X rules apart from other platforms", () => {
    expect(
      ruleProblems({ ...xRule(), platforms: ["x", "instagram"] }),
    ).not.toEqual([]);
    expect(
      ruleProblems({ ...newRuleDefaults(), trigger: "mention" }),
    ).toEqual(["Replies and mentions are for X rules."]);
  });

  it("refuse impossible limits", () => {
    const rule = newRuleDefaults();
    rule.limits = { max_per_hour: 0, delay_seconds: [300, 60] };
    expect(ruleProblems(rule)).toHaveLength(2);
  });
});
