import { setupWorker } from "msw/browser";

import { handlers } from "@/mocks/handlers";

const worker = setupWorker(...handlers);
let started: Promise<unknown> | null = null;

/** Safe to call more than once. */
export function startWorker(): Promise<unknown> {
  started ??= worker.start({ onUnhandledFrame: "bypass", quiet: true });
  return started;
}
