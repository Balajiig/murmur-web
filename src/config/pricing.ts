// Every price, limit and plan feature lives here. Components only read it.
// Anything in [BRACKETS] is a placeholder waiting for a confirmed value.

export type PlanId = "starter" | "growth" | "agency";
export type Currency = "INR" | "USD";
export type Billing = "monthly" | "yearly";

export interface Plan {
  id: PlanId;
  name: string;
  tagline: string;
  /** List price per month. */
  monthly: Record<Currency, number>;
  /** Shown as "Most popular". */
  highlighted?: boolean;
  limits: {
    connectedAccounts: number;
    users: number;
    brands: number;
    commentRepliesPerMonth: number;
    /** Accounts that can run goal autopilot and GTM flows. 0 = not included. */
    automationSeats: number;
  };
  /** Short, benefit-first lines. */
  features: string[];
  cta: { label: string };
}

export interface AddOn {
  id: string;
  name: string;
  monthly: Record<Currency, number>;
  note: string;
  availableOn: PlanId[];
  /** A one-off top-up for the current month, so yearly billing does not apply. */
  topUp?: boolean;
}

/** Yearly = monthly × 10, "2 months free". */
export const YEARLY_MONTHS_CHARGED = 10;
/** Placeholder until the trial length is confirmed. */
export const TRIAL_DAYS = "[N]";
export const PLATFORMS = [
  "Instagram",
  "Facebook",
  "Threads",
  "YouTube",
  "LinkedIn",
  "X",
] as const;

export const DEFAULT_BILLING: Billing = "yearly";
export const DEFAULT_CURRENCY: Currency = "INR";

export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "For solo founders and creators.",
    monthly: { INR: 1499, USD: 19 },
    limits: {
      connectedAccounts: 3,
      users: 1,
      brands: 1,
      commentRepliesPerMonth: 500,
      automationSeats: 0,
    },
    features: [
      "Publish to Instagram, Facebook, Threads, YouTube, LinkedIn and X",
      "One calendar for every platform",
      "Write once, adapt everywhere with AI",
      "Best-time hints and recycle your best posts",
      "Automated replies to comments on your own posts (review mode)",
      "Performance analytics for every account",
    ],
    cta: { label: "Start free trial" },
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "For small B2B and D2C teams.",
    monthly: { INR: 3999, USD: 49 },
    highlighted: true,
    limits: {
      connectedAccounts: 6,
      users: 3,
      brands: 1,
      commentRepliesPerMonth: 2000,
      automationSeats: 1,
    },
    features: [
      "Everything in Starter, plus:",
      "Goal autopilot: set a goal, and Murmur re-plans content and timing from your results",
      "GTM automation flows with ready-made templates",
      "Automation on 1 account",
      "3 team members",
    ],
    cta: { label: "Start free trial" },
  },
  {
    id: "agency",
    name: "Agency",
    tagline: "For agencies running several brands.",
    monthly: { INR: 9999, USD: 129 },
    limits: {
      connectedAccounts: 25,
      users: 10,
      brands: 5,
      commentRepliesPerMonth: 10000,
      automationSeats: 3,
    },
    features: [
      "Everything in Growth, plus:",
      "5 brands (workspaces) and 25 connected accounts",
      "10 team members",
      "Reviewer approval before posts and replies go out",
      "Automation on 3 accounts",
    ],
    cta: { label: "Start free trial" },
  },
];

export const addOns: AddOn[] = [
  {
    id: "automation-seat",
    name: "Extra automation seat",
    monthly: { INR: 1999, USD: 25 },
    note: "Run goal autopilot and GTM flows on one more account",
    availableOn: ["growth", "agency"],
  },
  {
    id: "brand",
    name: "Extra brand / workspace",
    monthly: { INR: 1499, USD: 19 },
    note: "Up to 6 connected accounts each",
    availableOn: ["starter", "growth", "agency"],
  },
  {
    id: "replies-1000",
    name: "Extra 1,000 comment replies",
    monthly: { INR: 499, USD: 6 },
    note: "Usage top-up for the current month",
    availableOn: ["starter", "growth", "agency"],
    topUp: true,
  },
];

export type ComparisonGroup =
  | "Platforms & publishing"
  | "AI & optimisation"
  | "Automation & comments"
  | "Analytics"
  | "Team & workspaces"
  | "Support";

export interface ComparisonRow {
  group: ComparisonGroup;
  label: string;
  /** true shows a check, false a dash. */
  values: Record<PlanId, boolean | string | number>;
}

const all = (value: boolean | string | number) => ({
  starter: value,
  growth: value,
  agency: value,
});
const limit = (key: keyof Plan["limits"]) =>
  Object.fromEntries(plans.map((plan) => [plan.id, plan.limits[key]])) as Record<
    PlanId,
    number
  >;

/** Automation seats, with 0 shown as "not included". */
const seats = Object.fromEntries(
  plans.map((plan) => [plan.id, plan.limits.automationSeats || false]),
) as Record<PlanId, number | false>;

export const comparisonGroups: ComparisonGroup[] = [
  "Platforms & publishing",
  "AI & optimisation",
  "Automation & comments",
  "Analytics",
  "Team & workspaces",
  "Support",
];

export const comparisonRows: ComparisonRow[] = [
  { group: "Platforms & publishing", label: "Publish to Instagram, Facebook, Threads, YouTube, LinkedIn and X", values: all(true) },
  { group: "Platforms & publishing", label: "Connected accounts", values: limit("connectedAccounts") },
  { group: "Platforms & publishing", label: "One calendar for every platform", values: all(true) },
  { group: "Platforms & publishing", label: "Recycle your best posts", values: all(true) },
  { group: "AI & optimisation", label: "Write once, adapt everywhere with AI", values: all(true) },
  { group: "AI & optimisation", label: "Best-time hints", values: all(true) },
  { group: "AI & optimisation", label: "Goal autopilot", values: { starter: false, growth: true, agency: true } },
  { group: "Automation & comments", label: "Automated replies to comments on your own posts", values: all(true) },
  { group: "Automation & comments", label: "Comment replies a month", values: limit("commentRepliesPerMonth") },
  { group: "Automation & comments", label: "GTM automation flows with ready-made templates", values: { starter: false, growth: true, agency: true } },
  { group: "Automation & comments", label: "Accounts running goal autopilot and flows", values: seats },
  { group: "Analytics", label: "Performance analytics for every account", values: all(true) },
  { group: "Team & workspaces", label: "Team members", values: limit("users") },
  { group: "Team & workspaces", label: "Brands (workspaces)", values: limit("brands") },
  { group: "Team & workspaces", label: "Reviewer approval before posts and replies go out", values: { starter: false, growth: false, agency: true } },
  { group: "Support", label: "Support level", values: all("[PLACEHOLDER]") },
];
