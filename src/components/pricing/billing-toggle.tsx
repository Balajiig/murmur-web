"use client";

import { ChoiceToggle } from "@/components/pricing/choice-toggle";
import type { Billing } from "@/config/pricing";

export function BillingToggle({
  value,
  onChange,
}: {
  value: Billing;
  onChange: (value: Billing) => void;
}) {
  return (
    <ChoiceToggle
      label="Billing period"
      value={value}
      onChange={onChange}
      options={[
        { value: "monthly", label: "Monthly" },
        {
          value: "yearly",
          label: (
            <>
              Yearly
              <span className="rounded-full bg-primary-strong px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                2 months free
              </span>
            </>
          ),
        },
      ]}
    />
  );
}
