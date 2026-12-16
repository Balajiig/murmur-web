import { expect, test } from "@playwright/test";

import { expectNoSidewaysScroll, logIn, watchErrors } from "./helpers";

const screens = [
  "Calendar",
  "Compose",
  "GTM flows",
  "Analytics",
  "Auto-comments",
  "Connections",
  "Settings",
  "Overview",
];

test("every screen opens from the menu", async ({ page }) => {
  const errors = watchErrors(page);
  await logIn(page);
  const menu = page.getByRole("button", { name: "Open menu" });
  for (const name of screens) {
    if (await menu.isVisible()) await menu.click();
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.locator("h1:visible")).toContainText(name);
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
