import { expect, test } from "@playwright/test";

/**
 * Browser checks for what happy-dom cannot see: the real bundle, the CSS
 * layout, and whether a click moves the page around. The happy-dom suite in
 * `tests/` covers the rules and the component flow.
 */

const LAPTOP = { width: 1280, height: 757 };
const PHONE = { width: 390, height: 844 };

test("the app boots in a real browser", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  await expect(page.locator("#root")).not.toBeEmpty();
  await expect(
    page.getByRole("heading", { name: "Zeitrechnung" }),
  ).toBeVisible();
  await expect(page).toHaveTitle("Zeitrechnung; name the calendar");
  expect(pageErrors).toEqual([]);
});

test("a document can be answered and the card does not move", async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await page.goto("/");
  await page.getByRole("button", { name: /open the first document/i }).click();

  const card = page.locator(".doc");
  await expect(card).toBeVisible();
  const before = await card.boundingBox();
  if (!before) throw new Error("the document card has no layout box");
  await expect(page.getByTestId("doc-date")).toHaveText("๑๔/๐๓/๒๕๖๙");

  // Opening a hint must not move the paper above it.
  await page.getByRole("button", { name: /the digits/i }).click();
  const afterHint = await card.boundingBox();
  if (!afterHint) throw new Error("the document card lost its box");
  expect(Math.abs(afterHint.y - before.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(afterHint.height - before.height)).toBeLessThanOrEqual(1);

  // Answer through the suggestion list, the way a player does.
  await page.getByTestId("guess-input").fill("thai");
  await page.getByRole("button", { name: "Thai Buddhist (BE)" }).click();
  await expect(page.getByTestId("reveal")).toBeVisible();
  await expect(page.getByTestId("round-points")).toHaveText("880 points");
  await expect(card).toBeVisible();
});

test("nothing overflows on a laptop or a phone", async ({ page }) => {
  for (const viewport of [LAPTOP, PHONE]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page
      .getByRole("button", { name: /open the first document/i })
      .click();

    const overflow = await page.evaluate(() => {
      const el = document.scrollingElement;
      return {
        scrollWidth: el?.scrollWidth ?? 0,
        innerWidth: window.innerWidth,
      };
    });
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
  }
});
