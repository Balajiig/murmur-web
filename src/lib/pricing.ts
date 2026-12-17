import {
  type Billing,
  type Currency,
  DEFAULT_BILLING,
  DEFAULT_CURRENCY,
  type PlanId,
  YEARLY_MONTHS_CHARGED,
} from "@/config/pricing";

const money: Record<Currency, Intl.NumberFormat> = {
  INR: new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }),
  USD: new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }),
};
const plain: Record<Currency, Intl.NumberFormat> = {
  INR: new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }),
  USD: new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }),
};
const spoken: Record<Currency, string> = { INR: "rupees", USD: "dollars" };

/** "₹1,00,000" or "$190". */
export function formatMoney(amount: number, currency: Currency) {
  return money[currency].format(amount);
}

/** "1,00,000 rupees", for screen readers. */
function speakMoney(amount: number, currency: Currency) {
  return `${plain[currency].format(amount)} ${spoken[currency]}`;
}

export const taxNote: Record<Currency, string> = {
  INR: "+ GST",
  USD: "Taxes may apply",
};

export function yearlyTotal(monthly: number) {
  return monthly * YEARLY_MONTHS_CHARGED;
}

/** What a month costs on this billing, rounded to the nearest whole unit. */
export function perMonth(monthly: number, billing: Billing) {
  return billing === "monthly" ? monthly : Math.round(yearlyTotal(monthly) / 12);
}

export interface PriceView {
  /** "₹1,249" */
  amount: string;
  /** "billed ₹14,990 yearly + GST" */
  note: string;
  /** "₹1,249/mo · billed ₹14,990 yearly" */
  summary: string;
  /** "1,249 rupees per month, billed 14,990 rupees yearly, plus GST" */
  spoken: string;
}

/**
 * A price per month on the chosen billing. A top-up is always bought for the
 * current month, so yearly billing does not apply to it.
 */
export function priceView(
  monthly: Record<Currency, number>,
  currency: Currency,
  billing: Billing,
  { topUp = false } = {},
): PriceView {
  const list = monthly[currency];
  const yearly = billing === "yearly" && !topUp;
  const month = yearly ? perMonth(list, "yearly") : list;
  const amount = formatMoney(month, currency);
  const billed = yearly
    ? `billed ${formatMoney(yearlyTotal(list), currency)} yearly`
    : topUp
      ? "for the current month"
      : "billed monthly";
  const note =
    currency === "INR" ? `${billed} ${taxNote.INR}` : `${billed} · ${taxNote.USD}`;
  const spokenBilled = yearly
    ? `billed ${speakMoney(yearlyTotal(list), currency)} yearly`
    : topUp
      ? "for the current month"
      : "billed monthly";
  return {
    amount,
    note,
    summary: `${amount}/mo · ${billed}`,
    spoken: `${speakMoney(month, currency)} per month, ${spokenBilled}, ${
      currency === "INR" ? "plus GST" : "taxes may apply"
    }`,
  };
}

export function parseBilling(value: string | null | undefined): Billing {
  return value === "monthly" || value === "yearly" ? value : DEFAULT_BILLING;
}

export function parseCurrency(value: string | null | undefined): Currency {
  return value === "INR" || value === "USD" ? value : DEFAULT_CURRENCY;
}

export interface CtaOptions {
  plan: PlanId;
  billing: Billing;
  currency: Currency;
  signedIn: boolean;
  /** False before launch, when signup is closed and the demo stands in. */
  live: boolean;
  demoHref: string;
}

/** Where a plan's button goes. The public pages never call the billing API. */
export function ctaHref({ plan, billing, currency, signedIn, live, demoHref }: CtaOptions) {
  const query = new URLSearchParams({ plan, billing, currency }).toString();
  if (signedIn) return `/app/settings?tab=billing&${query}`;
  return live ? `/signup?${query}` : demoHref;
}

/** "3 accounts · 1 user · 1 brand" */
export function limitsLine(limits: {
  connectedAccounts: number;
  users: number;
  brands: number;
}) {
  const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
  return [
    count(limits.connectedAccounts, "account"),
    count(limits.users, "user"),
    count(limits.brands, "brand"),
  ];
}
