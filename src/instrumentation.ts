import { mockingEnabled } from "@/lib/env";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && mockingEnabled) {
    const { mockServer } = await import("@/mocks/server");
    mockServer.listen({ onUnhandledFrame: "bypass" });
  }
}
