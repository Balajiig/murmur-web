import { expect, test } from "@playwright/test";

import { createToken, demoPassword, demoUser } from "../src/mocks/token";
import {
  changeSession,
  expectNoSidewaysScroll,
  expiredAccessToken,
  fillLogin,
  logIn,
  production,
  sessionCookies,
  watchErrors,
} from "./helpers";

const unique = (name: string) =>
  `${name}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@murmur.test`;

async function signUp(page: import("@playwright/test").Page, email: string) {
  await page.goto("/signup?plan=growth&cycle=yearly");
  await page.getByLabel("Your name").fill("Test Person");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Workspace name").fill("Test Workspace");
  await page.getByLabel("Password").fill("long-enough-1");
  await page.getByRole("button", { name: "Start free trial" }).click();
  await expect(
    page.getByText("Tick the box to agree to the Terms of Service"),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/signup/);
  await page.getByRole("checkbox", { name: /I agree to the Terms of Service/ }).check();
  await page.getByRole("button", { name: "Start free trial" }).click();
  await page.waitForURL("**/app");
  // Accepted at signup, so no request to accept the policy again.
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test("signup links the policies, opening in a new tab", async ({ page }) => {
  await page.goto("/signup");
  const consent = page.locator("form label").filter({ hasText: "I agree" });
  for (const [name, href] of [
    ["Terms of Service", "/terms"],
    ["Privacy Policy", "/privacy"],
  ]) {
    const link = consent.getByRole("link", { name: new RegExp(name) });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("target", "_blank");
  }
});

test("login checks the form, then returns to the page asked for", async ({
  page,
  context,
}) => {
  const errors = watchErrors(page);
  await page.goto("/app/calendar?view=list");
  await expect(page).toHaveURL(/\/login\?next=/);
  await expectNoSidewaysScroll(page);

  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Enter a valid email address")).toBeVisible();
  await fillLogin(page, "wrong");
  await expect(page.getByText("do not match")).toBeVisible();

  await fillLogin(page);
  await page.waitForURL("**/app/calendar?view=list");
  const cookies = await sessionCookies(context);
  expect(cookies).toHaveLength(2);
  for (const cookie of cookies) {
    expect(cookie.httpOnly).toBe(true);
    expect(cookie.sameSite).toBe("Lax");
    // Safari refuses secure cookies on plain http, so dev leaves them open.
    expect(cookie.secure).toBe(production);
  }
  expect(errors).toEqual([]);
});

test("an expired access token is refreshed once, without a trip to login", async ({
  page,
}) => {
  await logIn(page);
  await expect(page.getByText("Kite & Co.").first()).toBeVisible();
  await changeSession(page, { access: expiredAccessToken() });

  let refreshes = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/auth/refresh")) refreshes++;
  });
  await page.goto("/app");
  await expect(page.locator("dd").first()).toHaveText(/\d/);
  expect(refreshes).toBe(1);

  await changeSession(page, { access: null });
  await page.goto("/app");
  await expect(page.locator("dd").first()).toHaveText(/\d/);
});

test("a refused refresh token ends the session", async ({ page }) => {
  await logIn(page);
  await changeSession(page, { access: null, refresh: "not-valid" });
  await page.goto("/app");
  await page.waitForURL("**/login?next=**");
  await fillLogin(page);
  await page.waitForURL("**/app");
});

test("logging out closes the app", async ({ page, context }) => {
  await logIn(page);
  await page.getByRole("button", { name: "Your account" }).click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  await page.waitForURL("**/login");
  expect(await sessionCookies(context)).toHaveLength(0);
  await page.goto("/app");
  await expect(page).toHaveURL(/\/login/);
});

test("login ignores a next address outside the app", async ({ page }) => {
  await page.goto("/login?next=https://evil.example");
  await fillLogin(page);
  await page.waitForURL("**/app");
});

test("signup opens the workspace, and the emailed link confirms the address", async ({
  page,
}) => {
  const errors = watchErrors(page);
  const email = unique("new");
  await signUp(page, email);
  await expect(page.getByText("Test Workspace").first()).toBeVisible();
  await expect(page.getByText(`We sent a link to ${email}`)).toBeVisible();

  const token = createToken("verify", { ...demoUser, email }, 60);
  await page.goto(`/verify-email?token=${encodeURIComponent(token)}`);
  await page.getByRole("button", { name: "Confirm my email" }).click();
  await expect(
    page.getByRole("heading", { name: "Email confirmed" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Open Murmur" }).click();
  await expect(page.getByText("Test Workspace").first()).toBeVisible();
  await expect(page.getByText("Please confirm your email")).toHaveCount(0);

  await page.goto(`/verify-email?token=${encodeURIComponent(token)}`);
  await page.getByRole("button", { name: "Confirm my email" }).click();
  await expect(page.getByText("already been used")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a forgotten password can be replaced, once per link", async ({
  page,
}) => {
  const email = unique("forgot");
  await signUp(page, email);
  await changeSession(page, { access: null, refresh: null });

  await page.goto("/login");
  await page.getByRole("link", { name: "Forgot password?" }).click();
  // Next keeps the login page in the document, hidden, so pick the visible box.
  const visibleEmail = page.getByLabel("Email").filter({ visible: true });
  await page.waitForURL("**/forgot-password");
  await visibleEmail.fill(email);
  await page.getByRole("button", { name: "Send the link" }).click();
  await expect(
    page.getByRole("heading", { name: "Check your inbox" }),
  ).toBeVisible();

  const token = createToken("reset", { ...demoUser, email }, 60);
  const link = `/reset-password?token=${encodeURIComponent(token)}`;
  await page.goto(link);
  await expectNoSidewaysScroll(page);
  await page.getByLabel("New password").fill("a-new-password");
  await page.getByLabel("Repeat the password").fill("something-else");
  await page.getByRole("button", { name: "Save the new password" }).click();
  await expect(page.getByText("The passwords do not match")).toBeVisible();
  await page.getByLabel("Repeat the password").fill("a-new-password");
  await page.getByRole("button", { name: "Save the new password" }).click();
  await expect(
    page.getByRole("heading", { name: "Password changed" }),
  ).toBeVisible();

  await page.goto(link);
  await page.getByLabel("New password").fill("another-password");
  await page.getByLabel("Repeat the password").fill("another-password");
  await page.getByRole("button", { name: "Save the new password" }).click();
  await expect(page.getByText("already been used")).toBeVisible();
  await expect(page.getByRole("link", { name: "Get a new link" })).toBeVisible();

  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("a-new-password");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL("**/app");
});

test("the reset form does not say who has an account", async ({ request }) => {
  const ask = (email: string) =>
    request.post("/api/auth/forgot-password", { data: { email } });
  const [known, unknown] = [
    await ask(demoUser.email),
    await ask("nobody@murmur.test"),
  ];
  expect([known.status(), unknown.status()]).toEqual([204, 204]);
  // The old password still works until a link is used.
  const login = await request.post("/api/auth/login", {
    data: { email: demoUser.email, password: demoPassword },
  });
  expect(login.ok()).toBe(true);
});

test("a link without its token explains what to do", async ({ page }) => {
  for (const path of ["/reset-password", "/verify-email"]) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { name: "This link is not complete" }),
    ).toBeVisible();
  }
});
