"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import {
  type Billing,
  type Currency,
  DEFAULT_BILLING,
  DEFAULT_CURRENCY,
} from "@/config/pricing";
import { parseBilling, parseCurrency } from "@/lib/pricing";

export interface PricingChoice {
  billing: Billing;
  currency: Currency;
  setBilling: (billing: Billing) => void;
  setCurrency: (currency: Currency) => void;
}

/** Billing and currency kept in this component only, as on the home page. */
export function useLocalChoice(): PricingChoice {
  const [billing, setBilling] = useState<Billing>(DEFAULT_BILLING);
  const [currency, setCurrency] = useState<Currency>(DEFAULT_CURRENCY);
  return { billing, currency, setBilling, setCurrency };
}

/**
 * Billing and currency kept in the URL (?billing=yearly&currency=INR), so a
 * reload or a shared link keeps them. The page updates at once; the URL follows.
 */
export function useUrlChoice(): PricingChoice {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [billing, setBillingState] = useState(() => parseBilling(params.get("billing")));
  const [currency, setCurrencyState] = useState(() => parseCurrency(params.get("currency")));

  const write = (next: { billing: Billing; currency: Currency }) => {
    const query = new URLSearchParams(params.toString());
    query.set("billing", next.billing);
    query.set("currency", next.currency);
    router.replace(`${pathname}?${query.toString()}`, { scroll: false });
  };

  return {
    billing,
    currency,
    setBilling: (value) => {
      setBillingState(value);
      write({ billing: value, currency });
    },
    setCurrency: (value) => {
      setCurrencyState(value);
      write({ billing, currency: value });
    },
  };
}
