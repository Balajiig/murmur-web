import { expect, type BrowserContext, type Page } from "@playwright/test";

import { createToken, demoPassword, demoUser } from "../src/mocks/token";

export const production = process.env.E2E_MODE === "production";

export async function fillLogin(page: Page, password = demoPassword) {
  await page.getByLabel("Email").fill(demoUser.email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

export async function logIn(page: Page, path = "/app") {
  await page.goto(`/login?next=${encodeURIComponent(path)}`);
  await fillLogin(page);
  await page.waitForURL(`**${path}`);
}

/**
 * Changes session cookies with no app page open. An open page would notice the
 * missing session and navigate away in the middle of the test.
 */
export async function changeSession(
  page: Page,
  change: { access?: string | null; refresh?: string | null },
) {
  await page.goto("about:blank");
  const context = page.context();
  for (const [name, value] of [
    ["murmur_at", change.access],
    ["murmur_rt", change.refresh],
  ] as const) {
    if (value === undefined) continue;
    const [old] = (await context.cookies()).filter((c) => c.name === name);
    await context.clearCookies({ name });
    if (value !== null) {
      await context.addCookies([{ ...old, name, value }]);
    }
  }
}

export const expiredAccessToken = () => createToken("access", demoUser, -60);

export async function sessionCookies(context: BrowserContext) {
  const all = await context.cookies();
  return all.filter((cookie) => cookie.name.startsWith("murmur_"));
}

export async function expectNoSidewaysScroll(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(extra).toBeLessThanOrEqual(0);
}

/** Collects errors, apart from refused requests, which some tests cause. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    const text = message.text();
    if (message.type() === "error" && !text.includes("Failed to load resource"))
      errors.push(text);
  });
  return errors;
}
