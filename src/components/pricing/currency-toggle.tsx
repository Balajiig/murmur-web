"use client";

import { ChoiceToggle } from "@/components/pricing/choice-toggle";
import type { Currency } from "@/config/pricing";

export function CurrencyToggle({
  value,
  onChange,
}: {
  value: Currency;
  onChange: (value: Currency) => void;
}) {
  return (
    <ChoiceToggle
      label="Currency"
      value={value}
      onChange={onChange}
      options={[
        { value: "INR", label: <><span aria-hidden>₹</span> INR</> },
        { value: "USD", label: <><span aria-hidden>$</span> USD</> },
      ]}
    />
  );
}
