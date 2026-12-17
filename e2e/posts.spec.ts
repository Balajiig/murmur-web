import { expect, test, type Page } from "@playwright/test";

import { demoEditor, demoPassword } from "../src/mocks/token";
import { expectNoSidewaysScroll, logIn, watchErrors } from "./helpers";

const zone = "Asia/Kolkata";
const day = (offset: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(
    Date.now() + offset * 86_400_000,
  );

/** A real JPEG, drawn by the browser, so no binary file sits in the repo. */
async function jpeg(page: Page, width: number, height: number) {
  const data = await page.evaluate(
    ([w, h]) => {
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const context = canvas.getContext("2d");
      if (context) {
        context.fillStyle = "#d9461a";
        context.fillRect(0, 0, w, h);
      }
      return canvas.toDataURL("image/jpeg").split(",")[1];
    },
    [width, height],
  );
  return {
    name: "picture.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(data, "base64"),
  };
}

const upload = async (page: Page, width = 600, height = 600) =>
  page
    .getByLabel("Media: choose files", { exact: true })
    .setInputFiles(await jpeg(page, width, height));

async function writePost(page: Page, title: string) {
  await page.getByLabel("Post title").fill(title);
  await page.getByLabel("Main caption").fill("One idea. Many platforms.");
  await upload(page);
  await expect(
    page.getByRole("button", { name: "Remove image 1" }).first(),
  ).toBeVisible();
}

/** Phones open on the list, so both sizes end up on the month with this. */
const showMonth = (page: Page) =>
  page.getByRole("button", { name: "Month", exact: true }).click();

const chip = (page: Page, date: string, title: string) =>
  page.locator(`[data-date="${date}"]`).getByText(title);

test("write a post, see it on the calendar, drag it to another day", async ({
  page,
}, info) => {
  const errors = watchErrors(page);
  // Two days that share the month on screen, whatever today is.
  const [from, to] = [day(1), day(2)];
  await logIn(page, "/app/compose");
  await writePost(page, "Dragged post");
  await page.getByLabel("Date and time: date").fill(from);
  await expectNoSidewaysScroll(page);
  await page.getByRole("button", { name: "Schedule", exact: true }).click();
  await expect(
    page.getByText("Scheduled for Instagram and LinkedIn"),
  ).toBeVisible();

  await page.waitForURL("**/app/calendar");
  await showMonth(page);
  await expect(chip(page, from, "Dragged post")).toHaveCount(2);
  await expectNoSidewaysScroll(page);
  expect(errors).toEqual([]);
  test.skip(info.project.name === "phone", "Dragging is tested with a mouse");

  const source = await chip(page, from, "Dragged post").first().boundingBox();
  const target = await page.locator(`[data-date="${to}"]`).first().boundingBox();
  if (!source || !target) throw new Error("The calendar is not on screen");
  await page.mouse.move(source.x + 10, source.y + 5);
  await page.mouse.down();
  await page.mouse.move(target.x + 60, target.y + 60, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByText(/^Moved to/)).toBeVisible();
  await expect(chip(page, to, "Dragged post")).toHaveCount(1);
  await expect(chip(page, from, "Dragged post")).toHaveCount(1);

  // Still there after a reload, at the same time of day.
  await page.reload();
  await chip(page, to, "Dragged post").click();
  await expect(page.getByText(/10:00 AM/).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("a refused move goes back to where it was", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "Dragging is tested with a mouse");
  await logIn(page, "/app/calendar");
  await showMonth(page);
  const tomorrow = day(1);
  const post = chip(page, tomorrow, "Festive launch").first();
  const source = await post.boundingBox();
  const past = await page.locator(`[data-date="${day(-1)}"]`).first().boundingBox();
  if (!source || !past) throw new Error("The calendar is not on screen");
  await page.mouse.move(source.x + 10, source.y + 5);
  await page.mouse.down();
  await page.mouse.move(past.x + 60, past.y + 100, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByText("That time has passed")).toBeVisible();
  await expect(chip(page, tomorrow, "Festive launch")).toHaveCount(3);
});

test("each platform's own limits are checked", async ({ page }) => {
  await logIn(page, "/app/compose");
  await page.getByRole("button", { name: "Schedule", exact: true }).click();
  await expect(page.getByText("Give the post a title")).toBeVisible();
  await expect(
    page.getByText("Instagram needs at least one image or video"),
  ).toBeVisible();

  await page.getByLabel("Post title").fill("Limits");
  await page.getByLabel("Main caption").fill("x".repeat(2201));
  await expect(page.getByText("2,201 / 2,200")).toBeVisible();
  await expect(
    page.getByText("Too long for Instagram by 1 character"),
  ).toBeVisible();
  await page.getByLabel("Main caption").fill("Short");
  await upload(page, 400, 900);
  await expect(page.getByText("too tall for Instagram")).toBeVisible();

  await page.getByRole("button", { name: "YouTube", exact: true }).click();
  await page.getByLabel("Video title").fill("x".repeat(101));
  await expect(page.getByText("101 / 100")).toBeVisible();
  await expect(
    page.getByText("YouTube only takes MP4 or MOV files"),
  ).toBeVisible();
});

test("AI adapts one platform, and Undo takes it back", async ({ page }) => {
  await logIn(page, "/app/compose");
  await page.getByLabel("Main caption").fill("We rebuilt our onboarding.");
  await page.getByRole("tab", { name: "Instagram" }).click();
  const caption = page.getByLabel("Caption", { exact: true });
  await page.getByRole("button", { name: "Adapt with AI" }).click();
  await expect(caption).toHaveValue(/#contentmarketing/);
  await page.getByRole("tab", { name: "LinkedIn" }).click();
  await expect(caption).toHaveValue("We rebuilt our onboarding.");
  await page.getByRole("tab", { name: "Instagram" }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(caption).toHaveValue("We rebuilt our onboarding.");
});

test("publish now asks first, then goes out", async ({ page }) => {
  await logIn(page, "/app/compose");
  await writePost(page, "Out now");
  await page.getByRole("button", { name: "Publish now" }).click();
  await expect(
    page.getByText("This goes out right away on Instagram and LinkedIn."),
  ).toBeVisible();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Publish now" })
    .click();
  await page.waitForURL("**/app/calendar");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await page.getByText("Out now", { exact: true }).first().click();
  await expect(page.getByText("View on Instagram")).toBeVisible();
  await expect(page.getByText("View on LinkedIn")).toBeVisible();
});

test("a failed post can be retried", async ({ page }) => {
  await logIn(page, "/app/calendar?post=post-5");
  const card = page.getByRole("article", { name: "Instagram" });
  await card.getByRole("button", { name: "Retry" }).click();
  await expect(card.getByText("Publishing")).toBeVisible();
  await expect(card.getByText("View on Instagram")).toBeVisible();
});

test("a draft can be reopened, changed and put in a campaign", async ({
  page,
}) => {
  await logIn(page, "/app/compose");
  await page.getByLabel("Post title").fill("Rough idea");
  await page.getByLabel("Main caption").fill("First words");
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.waitForURL("**/app/calendar");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await page.getByText("Rough idea", { exact: true }).first().click();
  await page.getByRole("link", { name: "Edit post" }).click();
  await page.waitForURL("**/app/compose?post=**");
  const main = page.getByLabel("Main caption").filter({ visible: true });
  await expect(main).toHaveValue("First words");
  await main.fill("Better words");
  await page
    .getByRole("combobox", { name: "Campaign" })
    .filter({ visible: true })
    .click();
  await page.getByRole("option", { name: "Weekly tips" }).click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.waitForURL("**/app/calendar");
  await page.getByText("Rough idea", { exact: true }).first().click();
  await expect(page.getByText("Campaign: Weekly tips")).toBeVisible();
  await expect(page.getByText("Better words").first()).toBeVisible();
});

test("filters narrow the calendar", async ({ page }) => {
  await logIn(page, "/app/calendar");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.getByText("Ask us anything")).toBeVisible();
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Needs approval" }).click();
  await expect(page.getByText("Ask us anything")).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("Ask us anything")).toBeVisible();
  await page.getByRole("button", { name: "Instagram", exact: true }).click();
  await expect(page.getByText("Ask us anything")).toHaveCount(0);
});

test("an editor's post waits for approval, and an owner approves", async ({
  page,
}) => {
  await page.goto("/login?next=/app/compose");
  await page.getByLabel("Email").fill(demoEditor.email);
  await page.getByLabel("Password").fill(demoPassword);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL("**/app/compose");

  // The editor accepted an older privacy policy, so they are asked again.
  const policy = page.getByRole("dialog", { name: "We have updated our Privacy Policy" });
  await expect(policy).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(policy).toBeVisible();
  await expect(policy.getByRole("link", { name: /Privacy Policy/ })).toHaveAttribute("href", "/privacy");
  await policy.getByRole("button", { name: "Accept and continue" }).click();
  await expect(policy).toHaveCount(0);

  await writePost(page, "For review");
  await expect(page.getByRole("button", { name: "Publish now" })).toHaveCount(0);
  await page.getByRole("button", { name: "Send for approval" }).click();
  await page.waitForURL("**/app/calendar");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await page.getByText("For review", { exact: true }).first().click();
  const card = page.getByRole("article", { name: "Instagram" });
  await expect(card.getByText("Needs approval")).toBeVisible();
  await expect(card.getByRole("button", { name: "Approve" })).toHaveCount(0);
  await page.keyboard.press("Escape");

  // Same tab, so the same mock data, but now as the owner.
  await page.getByRole("button", { name: "Your account" }).click();
  await page.getByRole("menuitem", { name: "Log out" }).click();
  await page.waitForURL("**/login");
  await logIn(page, "/app/calendar");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await page.getByText("For review", { exact: true }).first().click();
  await card.getByRole("button", { name: "Approve" }).click();
  await expect(card.getByText("Scheduled", { exact: true })).toBeVisible();
});
