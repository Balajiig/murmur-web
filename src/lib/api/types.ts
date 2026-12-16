import type { components } from "@/lib/api/schema";

/** A named type from the API contract, for example `Schema<"Post">`. */
export type Schema<Name extends keyof components["schemas"]> =
  components["schemas"][Name];
