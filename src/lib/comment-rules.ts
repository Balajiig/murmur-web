import type { Schema } from "@/lib/api/types";

type RuleInput = Schema<"CommentRuleInput">;
type Trigger = Schema<"RuleTrigger">;

/**
 * On X, Murmur only answers people who engaged first: a reply to the user's own
 * post, or a mention of the user.
 */
export const xTriggers: readonly Trigger[] = ["reply", "mention"];

/** X allows one reply to each reply or mention. */
export const X_REPLIES_PER_INTERACTION = 1;

/** A new rule. It always starts in review mode: people opt in to automatic. */
export function newRuleDefaults(): RuleInput {
  return {
    name: "",
    platforms: ["instagram"],
    scope: { type: "all_posts" },
    trigger: "comment",
    match: { type: "question" },
    reply: { mode: "ai", tone: "Friendly", guidance: "" },
    approval: "review",
    limits: { max_per_hour: 10, delay_seconds: [60, 300] },
    active: true,
  };
}

/** What is wrong with a rule, in words for the user. Empty when it is fine. */
export function ruleProblems(rule: RuleInput): string[] {
  const problems: string[] = [];
  if (rule.platforms.length === 0) problems.push("Pick at least one platform.");
  const onX = rule.platforms.includes("x");
  if (onX && rule.platforms.length > 1) {
    problems.push("X rules work differently, so give X a rule of its own.");
  }
  if (onX && !xTriggers.includes(rule.trigger)) {
    problems.push(
      "On X, Murmur only replies to people who replied to your post or mentioned you.",
    );
  }
  if (onX && rule.match.type === "keyword") {
    problems.push("On X, Murmur does not reply to people because of keywords.");
  }
  if (!onX && rule.trigger !== "comment") {
    problems.push("Replies and mentions are for X rules.");
  }
  if (
    onX &&
    rule.limits.max_replies_per_interaction !== X_REPLIES_PER_INTERACTION
  ) {
    problems.push("On X, Murmur replies once to each reply or mention.");
  }
  const [shortest, longest] = rule.limits.delay_seconds;
  if (rule.limits.max_per_hour < 1) problems.push("Allow at least one reply an hour.");
  if (shortest < 0 || longest < shortest) {
    problems.push("The longest delay must be at least the shortest.");
  }
  return problems;
}

export const triggerLabels: Record<Trigger, string> = {
  comment: "Comments on your posts",
  reply: "Replies to your posts",
  mention: "Mentions of you",
};
