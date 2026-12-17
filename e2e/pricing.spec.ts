import { expect, type Page, test } from "@playwright/test";

import { expectNoSidewaysScroll, logIn, watchErrors } from "./helpers";

const card = (page: Page, name: string) =>
  page
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name, exact: true }) });

const cta = (page: Page, name: string) =>
  card(page, name).getByRole("link", { name: `Start free trial of ${name}` });

/** Events from track(), which the page sends as DOM events. */
async function watchEvents(page: Page) {
  await page.evaluate(() => {
    const events: unknown[] = [];
    (window as unknown as { events: unknown[] }).events = events;
    window.addEventListener("murmur:track", (event) =>
      events.push((event as CustomEvent).detail),
    );
  });
  return () => page.evaluate(() => (window as unknown as { events: unknown[] }).events);
}

test("toggles change prices and the URL, and a reload keeps them", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/pricing");
  await expect(page).toHaveTitle("Pricing – Murmur");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Plans that grow with your goals",
  );
  const growth = card(page, "Growth");
  await expect(growth).toContainText("₹3,333");
  await expect(growth).toContainText("billed ₹39,990 yearly + GST");
  await expect(growth).toContainText("Most popular");
  await expect(page.getByText("All prices in INR exclude GST")).toBeVisible();
  const events = await watchEvents(page);

  const billing = page.getByRole("group", { name: "Billing period" });
  const currency = page.getByRole("group", { name: "Currency" });
  await currency.getByRole("button", { name: "USD" }).click();
  await expect(page).toHaveURL(/currency=USD/);
  await expect(page).toHaveURL(/billing=yearly/);
  await expect(growth).toContainText("$41");
  await expect(page.getByText("Taxes may apply based on your location.")).toBeVisible();

  await billing.getByRole("button", { name: "Monthly" }).click();
  await expect(page).toHaveURL(/billing=monthly/);
  await expect(growth).toContainText("$49");
  await expect(growth).toContainText("billed monthly");
  await expect(cta(page, "Starter")).toHaveAttribute(
    "href",
    "/signup?plan=starter&billing=monthly&currency=USD",
  );
  expect(await events()).toEqual([
    { event: "pricing_toggle_currency", properties: { billing: "yearly", currency: "USD", location: "pricing" } },
    { event: "pricing_toggle_billing", properties: { billing: "monthly", currency: "USD", location: "pricing" } },
  ]);

  await page.reload();
  await expect(card(page, "Growth")).toContainText("$49");
  await expect(billing.getByRole("button", { name: "Monthly" })).toHaveAttribute("aria-pressed", "true");
  await expect(currency.getByRole("button", { name: "USD" })).toHaveAttribute("aria-pressed", "true");
  await expectNoSidewaysScroll(page);
  expect(errors).toEqual([]);
});

test("unknown choices in the URL fall back to INR and yearly", async ({ page }) => {
  await page.goto("/pricing?billing=weekly&currency=EUR");
  await expect(card(page, "Starter")).toContainText("₹1,249");
  await expect(card(page, "Starter")).toContainText("billed ₹14,990 yearly + GST");
});

test("the keyboard works the toggles", async ({ page }) => {
  await page.goto("/pricing");
  const monthly = page
    .getByRole("group", { name: "Billing period" })
    .getByRole("button", { name: "Monthly" });
  await monthly.focus();
  await page.keyboard.press("Enter");
  await expect(card(page, "Starter")).toContainText("₹1,499");
});

test("plan buttons carry the choice to signup", async ({ page }) => {
  await page.goto("/pricing?billing=yearly&currency=INR");
  for (const plan of ["starter", "growth", "agency"]) {
    const name = plan[0].toUpperCase() + plan.slice(1);
    await expect(cta(page, name)).toHaveAttribute(
      "href",
      `/signup?plan=${plan}&billing=yearly&currency=INR`,
    );
  }
  await expect(
    page.getByRole("region", { name: "Move your market as one." }).getByRole("link", { name: "Start free trial" }),
  ).toHaveAttribute("href", "/signup?plan=growth&billing=yearly&currency=INR");

  await cta(page, "Agency").click();
  await page.waitForURL("**/signup?plan=agency&billing=yearly&currency=INR");
});

test("signed-in buttons go to billing settings", async ({ page }) => {
  await logIn(page);
  await page.goto("/pricing?currency=USD&billing=monthly");
  await expect(cta(page, "Growth")).toHaveAttribute(
    "href",
    "/app/settings?tab=billing&plan=growth&billing=monthly&currency=USD",
  );
});

test("every plan's features can be compared", async ({ page, viewport }) => {
  await page.goto("/pricing");
  if ((viewport?.width ?? 0) < 768) {
    await expect(page.getByRole("table")).toBeHidden();
    const growth = page.getByRole("button", { name: "Growth: all features" });
    await growth.click();
    await expect(growth).toHaveAttribute("aria-expanded", "true");
    const panel = page.getByRole("region", { name: "Growth: all features" });
    await expect(panel).toContainText("Goal autopilot");
    await expect(panel).toContainText("2,000");
  } else {
    const table = page.getByRole("table", { name: "Features in each plan" });
    await expect(table).toBeVisible();
    await expect(table.getByRole("columnheader")).toHaveCount(4);
    await expect(table.getByRole("row", { name: /Comment replies a month/ })).toContainText("10,000");
    // The plan header stays in view while the rows scroll.
    await table.getByRole("rowheader", { name: "Support level" }).scrollIntoViewIfNeeded();
    await expect(table.getByRole("columnheader", { name: /Agency/ })).toBeInViewport();
  }
  await expectNoSidewaysScroll(page);
});

test("the home page shows the plans and no founders section", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#founders")).toHaveCount(0);
  await expect(page.getByText("[FOUNDER PHOTO]")).toHaveCount(0);
  const pricing = page.locator("#pricing");
  await expect(card(page, "Growth")).toContainText("₹3,333");
  await pricing.getByRole("group", { name: "Currency" }).getByRole("button", { name: "USD" }).click();
  await expect(card(page, "Growth")).toContainText("$41");
  await expect(page).toHaveURL(/\/$/);
  await expect(pricing.getByRole("link", { name: "Compare all features" })).toHaveAttribute("href", "/pricing");
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "How it works" }),
  ).toHaveAttribute("href", "/#how");
  await expectNoSidewaysScroll(page);
});
