import { expect, test } from "@playwright/test";

import { expectNoSidewaysScroll, watchErrors } from "./helpers";

// The site before launch, with NEXT_PUBLIC_SITE_LIVE off.

const legal = ["/privacy", "/terms", "/refund", "/disclaimer", "/data-deletion"];

test("search engines are kept out of every page but the policies", async ({
  page,
  request,
}) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /\n");
  for (const path of legal) expect(robots).toContain(`Allow: ${path}\n`);
  for (const path of legal) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "index, follow",
    );
  }
  for (const path of ["/", "/pricing", "/login", "/signup"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(page.getByRole("note")).toContainText("launching soon");
    await expectNoSidewaysScroll(page);
  }
});

test("Start free opens the demo, with its login filled in", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Start free" }).first().click();
  await page.waitForURL("**/login?demo=1");
  await expect(page.getByLabel("Email")).toHaveValue("demo@murmur.test");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL("**/app");
  await expect(page.getByText("Kite & Co.").first()).toBeVisible();
  await expect(page.getByRole("note")).toContainText("demo data");
  expect(errors).toEqual([]);
});

test("signup is closed, on the page and behind it", async ({ page, request }) => {
  await page.goto("/signup?plan=growth");
  await expect(
    page.getByRole("heading", { name: "Accounts open at launch" }),
  ).toBeVisible();
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(page.locator("form")).toHaveCount(0);
  const response = await request.post("/api/auth/signup", {
    data: {},
    headers: { origin: new URL(page.url()).origin },
  });
  expect(response.status()).toBe(403);
});
