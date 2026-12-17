import { describe, expect, it } from "vitest";

import {
  addOns,
  type Currency,
  plans,
  YEARLY_MONTHS_CHARGED,
} from "@/config/pricing";
import {
  ctaHref,
  formatMoney,
  limitsLine,
  parseBilling,
  parseCurrency,
  perMonth,
  priceView,
  yearlyTotal,
} from "@/lib/pricing";

const plan = (id: string) => plans.find((item) => item.id === id)!;

describe("yearly prices", () => {
  // [plan, currency, yearly total, per month]
  const cases: [string, Currency, number, number][] = [
    ["starter", "INR", 14990, 1249],
    ["growth", "INR", 39990, 3333],
    ["agency", "INR", 99990, 8333],
    ["starter", "USD", 190, 16],
    ["growth", "USD", 490, 41],
    ["agency", "USD", 1290, 108],
  ];

  it.each(cases)("%s in %s", (id, currency, total, month) => {
    const monthly = plan(id).monthly[currency];
    expect(yearlyTotal(monthly)).toBe(total);
    expect(perMonth(monthly, "yearly")).toBe(month);
    expect(perMonth(monthly, "monthly")).toBe(monthly);
  });

  it("charges ten months for a year", () => {
    expect(YEARLY_MONTHS_CHARGED).toBe(10);
  });
});

describe("price text", () => {
  it("shows Starter in rupees, yearly", () => {
    const view = priceView(plan("starter").monthly, "INR", "yearly");
    expect(view.summary).toBe("₹1,249/mo · billed ₹14,990 yearly");
    expect(view.note).toBe("billed ₹14,990 yearly + GST");
    expect(view.spoken).toBe(
      "1,249 rupees per month, billed 14,990 rupees yearly, plus GST",
    );
  });

  it("shows Starter in dollars, yearly and monthly", () => {
    expect(priceView(plan("starter").monthly, "USD", "yearly").summary).toBe(
      "$16/mo · billed $190 yearly",
    );
    const monthly = priceView(plan("starter").monthly, "USD", "monthly");
    expect(monthly.amount).toBe("$19");
    expect(monthly.note).toBe("billed monthly · Taxes may apply");
  });

  it("groups rupees in lakhs", () => {
    expect(formatMoney(100000, "INR")).toBe("₹1,00,000");
    expect(formatMoney(1234567, "INR")).toBe("₹12,34,567");
    expect(formatMoney(100000, "USD")).toBe("$100,000");
  });

  it("prices add-ons, keeping top-ups monthly", () => {
    const [seat, brand, replies] = addOns;
    expect(priceView(seat.monthly, "INR", "monthly").amount).toBe("₹1,999");
    expect(priceView(seat.monthly, "INR", "yearly").amount).toBe("₹1,666");
    expect(priceView(brand.monthly, "USD", "monthly").amount).toBe("$19");
    const topUp = priceView(replies.monthly, "INR", "yearly", { topUp: replies.topUp });
    expect(topUp.amount).toBe("₹499");
    expect(topUp.note).toBe("for the current month + GST");
    expect(priceView(replies.monthly, "USD", "monthly", { topUp: true }).amount).toBe("$6");
  });

  it("counts limits", () => {
    expect(limitsLine(plan("starter").limits)).toEqual(["3 accounts", "1 user", "1 brand"]);
    expect(limitsLine(plan("agency").limits)).toEqual(["25 accounts", "10 users", "5 brands"]);
  });
});

describe("pricing config", () => {
  it("highlights exactly one plan", () => {
    expect(plans.filter((item) => item.highlighted)).toHaveLength(1);
  });

  it("gets dearer from Starter to Agency, in both currencies", () => {
    expect(plans.map((item) => item.id)).toEqual(["starter", "growth", "agency"]);
    for (const currency of ["INR", "USD"] as const) {
      const prices = plans.map((item) => item.monthly[currency]);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
      expect(new Set(prices).size).toBe(prices.length);
    }
  });

  it("offers add-ons only on real plans", () => {
    const ids = new Set(plans.map((item) => item.id));
    for (const addOn of addOns) {
      expect(addOn.availableOn.length).toBeGreaterThan(0);
      for (const id of addOn.availableOn) expect(ids.has(id)).toBe(true);
    }
  });

  it("never describes automation beyond the customer's own accounts", () => {
    const text = JSON.stringify({ plans, addOns }).toLowerCase();
    for (const banned of ["prospect", "outreach", "connection request", "auto-like", "follow-up", "intro message", "linkedin gtm"]) {
      expect(text).not.toContain(banned);
    }
  });
});

describe("choices from the URL", () => {
  it("falls back to INR and yearly", () => {
    expect(parseBilling("monthly")).toBe("monthly");
    expect(parseBilling("weekly")).toBe("yearly");
    expect(parseBilling(null)).toBe("yearly");
    expect(parseCurrency("USD")).toBe("USD");
    expect(parseCurrency("usd")).toBe("INR");
  });

  it("sends buttons to signup, settings or the demo", () => {
    const base = { plan: "growth", billing: "yearly", currency: "USD", demoHref: "/login?demo=1" } as const;
    expect(ctaHref({ ...base, signedIn: false, live: true })).toBe(
      "/signup?plan=growth&billing=yearly&currency=USD",
    );
    expect(ctaHref({ ...base, signedIn: true, live: true })).toBe(
      "/app/settings?tab=billing&plan=growth&billing=yearly&currency=USD",
    );
    expect(ctaHref({ ...base, signedIn: false, live: false })).toBe("/login?demo=1");
  });
});
