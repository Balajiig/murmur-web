import type { Billing, Currency, PlanId } from "@/config/pricing";

type Location = "pricing" | "home";

interface Events {
  pricing_toggle_billing: { billing: Billing; currency: Currency; location: Location };
  pricing_toggle_currency: { billing: Billing; currency: Currency; location: Location };
  pricing_cta_click: { plan: PlanId; billing: Billing; currency: Currency; location: Location };
}

export type TrackEvent = keyof Events;

/**
 * Records a product event. No analytics service is connected yet, so this only
 * fires a "murmur:track" DOM event, which tests can listen for.
 */
export function track<E extends TrackEvent>(event: E, properties: Events[E]) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("murmur:track", { detail: { event, properties } }),
  );
}
