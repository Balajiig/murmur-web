import { expect, test } from "@playwright/test";

import { expectNoSidewaysScroll, logIn } from "./helpers";

const documents = [
  ["/privacy", "Privacy Policy"],
  ["/terms", "Terms of Service"],
  ["/refund", "Refund and Cancellation Policy"],
  ["/disclaimer", "Disclaimer"],
  ["/data-deletion", "Data Deletion Instructions"],
] as const;

test("the policies are public, server-rendered and named", async ({ request, page }) => {
  for (const [path, name] of documents) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(html).toContain(`<title>${name} – Murmur</title>`);
    expect(html).toMatch(new RegExp(`<h1[^>]*>${name}</h1>`));
    expect(html).not.toMatch(/<meta name="robots" content="[^"]*noindex/);

    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expectNoSidewaysScroll(page);
  }
  await page.goto("/privacy");
  for (const id of [
    "8-meta-instagram-facebook-and-threads",
    "9-google-youtube",
    "10-linkedin",
    "11-x-formerly-twitter",
  ]) {
    await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/data-deletion</loc>");
});

test("the footer links every policy", async ({ page }) => {
  await page.goto("/");
  const legal = page.getByRole("contentinfo");
  for (const [path, label] of [
    ["/privacy", "Privacy"],
    ["/terms", "Terms"],
    ["/refund", "Refund"],
    ["/disclaimer", "Disclaimer"],
    ["/data-deletion", "Data Deletion"],
  ]) {
    await expect(legal.getByRole("link", { name: label, exact: false }).first()).toHaveAttribute(
      "href",
      path,
    );
  }
  await expect(legal).toContainText("© 2026 YBOne Strategic Solutions Private Limited");
  await expect(legal.getByRole("link", { name: "support@ybonesolutions.com" })).toBeVisible();
});

test("every connection explains what Murmur will do first", async ({ page }) => {
  await logIn(page, "/app/connections");
  const cards = page.locator("main section.rounded-xl h2");
  await expect(cards).toHaveText([
    "Instagram",
    "Facebook",
    "Threads",
    "YouTube",
    "LinkedIn",
    "X",
  ]);
  const sections = {
    Instagram: "8-meta-instagram-facebook-and-threads",
    Facebook: "8-meta-instagram-facebook-and-threads",
    Threads: "8-meta-instagram-facebook-and-threads",
    YouTube: "9-google-youtube",
    LinkedIn: "10-linkedin",
    X: "11-x-formerly-twitter",
  };
  for (const [label, section] of Object.entries(sections)) {
    const card = page.getByRole("region", { name: label, exact: true });
    await expect(
      card.getByRole("link", { name: `How to remove Murmur's access to ${label}` }),
    ).toHaveAttribute("href", "/data-deletion");
    await card.getByRole("button", { name: /^Connect|^Reconnect/ }).first().click();
    const dialog = page.getByRole("dialog", { name: `Connect ${label}` });
    // Publish, analytics, optimise, comments, and edit where the API allows it.
    expect(await dialog.getByRole("listitem").count()).toBeGreaterThanOrEqual(4);
    await expect(dialog.getByRole("listitem").filter({ hasText: /repl/i })).toHaveCount(1);
    await expect(
      dialog.getByRole("link", { name: new RegExp(`^How we handle ${label} data`) }),
    ).toHaveAttribute("href", `/privacy#${section}`);
    if (label === "YouTube") {
      await expect(dialog).toContainText(
        "Murmur uses YouTube API Services. By connecting, you agree to the YouTube Terms of Service",
      );
      for (const href of [
        "https://www.youtube.com/t/terms",
        "https://policies.google.com/privacy",
        "https://security.google.com/settings/security/permissions",
      ]) {
        await expect(dialog.locator(`a[href="${href}"]`)).toHaveCount(1);
      }
    }
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toHaveCount(0);
  }
  await expectNoSidewaysScroll(page);
});

test("rules wait for review until automatic is confirmed", async ({ page }) => {
  await logIn(page, "/app/comments");
  const rule = page.getByRole("article", { name: "Answer questions" });
  await expect(rule.getByText("Review", { exact: true })).toBeVisible();
  const automatic = rule.getByRole("switch", { name: "Send replies without my review" });

  await automatic.click();
  const confirm = page.getByRole("dialog", { name: /automatically/ });
  await confirm.getByRole("button", { name: "Cancel" }).click();
  await expect(automatic).not.toBeChecked();

  await automatic.click();
  await confirm.getByRole("button", { name: "Send automatically" }).click();
  await expect(automatic).toBeChecked();
  await expect(rule.getByText("Automatic", { exact: true })).toBeVisible();

  // Switching a rule on asks for consent first.
  const thanks = page.getByRole("article", { name: "Thank everyone" });
  const on = thanks.getByRole("switch", { name: "Rule on" });
  await on.click();
  const consent = page.getByRole("dialog", { name: "Switch on Thank everyone?" });
  await expect(consent).toContainText("wait for you to approve each one");
  await consent.getByRole("button", { name: "Cancel" }).click();
  await expect(on).not.toBeChecked();
  await on.click();
  await consent.getByRole("button", { name: "Switch on" }).click();
  await expect(on).toBeChecked();

  const x = page.getByRole("article", { name: "Answer mentions on X" });
  await expect(x).toContainText("Mentions of you");
  await expect(x).toContainText("1 reply");
  await expect(x).toContainText("“Automated” label");
  await expectNoSidewaysScroll(page);
});
