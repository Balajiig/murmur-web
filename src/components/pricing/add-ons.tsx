"use client";

import { PriceTag } from "@/components/pricing/price-tag";
import { addOns, type Billing, type Currency, plans } from "@/config/pricing";
import { priceView } from "@/lib/pricing";

/** "Available on Growth and Agency", or nothing when every plan has it. */
function availability(ids: string[]) {
  if (ids.length === plans.length) return null;
  const names = plans.filter((plan) => ids.includes(plan.id)).map((plan) => plan.name);
  const list =
    names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  return `Available on ${list}`;
}

export function AddOns({ billing, currency }: { billing: Billing; currency: Currency }) {
  return (
    <section aria-labelledby="add-ons-title" className="mt-20">
      <h2 id="add-ons-title" className="font-display text-2xl tracking-display sm:text-3xl">
        Add-ons
      </h2>
      <p className="mt-2 text-muted-foreground">Add what you need to any plan, when you need it.</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {addOns.map((addOn) => {
          const tag = availability(addOn.availableOn);
          return (
            <li key={addOn.id} className="flex flex-col rounded-2xl border p-5">
              <h3 className="font-semibold">{addOn.name}</h3>
              <PriceTag
                size="sm"
                price={priceView(addOn.monthly, currency, billing, { topUp: addOn.topUp })}
                className="mt-2"
              />
              <p className="mt-2 text-sm">{addOn.note}</p>
              {tag && (
                <p className="mt-3 w-fit rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
                  {tag}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
