export interface Plan {
  id: string;
  name: string;
  summary: string;
  monthlyPrice: string;
  yearlyPrice: string;
  features: string[];
  popular?: boolean;
}

// Prices, limits and the split of features between plans are still to be
// confirmed. Anything in square brackets is a placeholder.
export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    summary: "For one brand getting into a steady rhythm.",
    monthlyPrice: "[₹ PRICE]",
    yearlyPrice: "[₹ PRICE]",
    features: [
      "[NUMBER] connected accounts",
      "[NUMBER] team members",
      "Content calendar",
      "Composer for all three platforms",
      "Comment replies with review",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    summary: "For teams that want content to run itself.",
    monthlyPrice: "[₹ PRICE]",
    yearlyPrice: "[₹ PRICE]",
    popular: true,
    features: [
      "[NUMBER] connected accounts",
      "[NUMBER] team members",
      "Everything in Starter",
      "GTM automation flows",
      "AI captions and reply drafts",
    ],
  },
  {
    id: "agency",
    name: "Agency",
    summary: "For agencies looking after many brands.",
    monthlyPrice: "[₹ PRICE]",
    yearlyPrice: "[₹ PRICE]",
    features: [
      "[NUMBER] connected accounts",
      "[NUMBER] team members",
      "Everything in Growth",
      "[NUMBER] client workspaces",
      "Roles for clients and teammates",
    ],
  },
];
