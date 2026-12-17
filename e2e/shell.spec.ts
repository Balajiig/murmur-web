import { expect, test } from "@playwright/test";

import { expectNoSidewaysScroll, logIn, watchErrors } from "./helpers";

// Menu link, then the heading it leads to.
const screens = [
  ["Calendar", "Calendar"],
  ["Compose", "New post"],
  ["GTM flows", "GTM flows"],
  ["Analytics", "Analytics"],
  ["Auto-comments", "Auto-comments"],
  ["Connections", "Connections"],
  ["Settings", "Settings"],
  ["Overview", "Overview"],
] as const;

test("every screen opens from the menu", async ({ page }) => {
  const errors = watchErrors(page);
  await logIn(page);
  const menu = page.getByRole("button", { name: "Open menu" });
  for (const [name, heading] of screens) {
    if (await menu.isVisible()) await menu.click();
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.locator("h1:visible")).toContainText(heading);
    await expectNoSidewaysScroll(page);
  }
  expect(errors).toEqual([]);
});

test("the landing page loads no mocks", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  expect(requests.filter((url) => url.includes("mockServiceWorker"))).toEqual(
    [],
  );
});
