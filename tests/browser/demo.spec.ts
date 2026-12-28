import { test, expect } from "@playwright/test";
import { PNG } from "pngjs";
import jsQR from "jsqr";
test("coffee, enrollment, QR, storage and isolation", async ({
  page,
  browser,
  baseURL,
  isMobile,
}) => {
  const button = (name: string) =>
    page
      .getByRole("button", { name, exact: true })
      .filter({ visible: true })
      .first();
  const click = (name: string) => button(name).click();
  const snap = async (file: string) => {
    if (process.env.CAPTURE)
      await page.screenshot({ path: "docs/" + file + ".png" });
  };
  await page.goto("./");
  await page.getByRole("link", { name: "Try the demo" }).first().click();
  await expect(page.getByText("Saved locally")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  if (!isMobile) {
    await snap("studio");
    await page.setViewportSize({ width: 1280, height: 800 });
    await snap("studio-small");
  }
  await click("#165641");
  await page.getByLabel("Program name").fill("The Club");
  if (isMobile) await click("Preview");
  await click("Google Wallet");
  await expect(page.locator(".google")).toContainText("The Club");
  await click("Apple Wallet");
  const { data, width, height } = PNG.sync.read(
    await page.locator(".barcode svg").screenshot(),
  );
  expect(jsQR(new Uint8ClampedArray(data), width, height)?.data).toBe(
    new URL("demo/?view=card", baseURL).href,
  );
  await click("Preview enrollment");
  await click("Open web card");
  await expect(page.locator(".pass")).toContainText("7 / 8");
  await click("Back");
  await click("Try the checkout");
  await expect(page.locator(".pass")).toContainText("7 / 8");
  if (isMobile) await snap("before");
  await click("Add stamp");
  await expect(page.getByText("Free coffee unlocked")).toBeVisible();
  await expect(page.locator(".filled")).toHaveCount(8);
  if (isMobile) {
    await page.waitForTimeout(260);
    await snap("earned");
    await page.setViewportSize({ width: 360, height: 800 });
    await snap("small");
  }
  await click("Redeem coffee");
  await expect(page.getByRole("dialog")).toContainText("Lia Costa");
  await click("Confirm");
  await expect(page.locator(".pass")).toContainText("0 / 8");
  if (isMobile) await snap("redeemed");
  await click("View activity");
  await expect(page.getByRole("dialog")).toContainText("Ana Lima");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.reload();
  await expect(page.getByLabel("Program name")).toHaveValue("The Club");
  await click("Try the checkout");
  await expect(page.locator(".pass")).toContainText("0 / 8");
  await click("Scan another card");
  await page.getByLabel("Member code").fill("MC-03842157");
  await click("Find card");
  await expect(page.locator(".pass")).toContainText("0 / 8");
  const second = await browser.newPage();
  await second.goto(new URL("demo/", baseURL).href);
  await second
    .getByRole("button", { name: "Try the checkout" })
    .filter({ visible: true })
    .click();
  await expect(second.locator(".pass")).toContainText("7 / 8");
  await second.getByRole("button", { name: "Add stamp" }).click();
  await click("Back");
  if (isMobile) await click("Menu");
  await click("Reset demo");
  await page.getByRole("dialog").getByText("Reset demo").click();
  await click("Try the checkout");
  await expect(page.locator(".pass")).toContainText("7 / 8");
  await expect(second.locator(".pass")).toContainText("8 / 8");
  await second.close();
});

test("Brazilian Portuguese persists across navigation", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Português do Brasil" }).click();
  await page.getByText("Testar a demo").first().click();
  await expect(page.getByText("Salvo aqui")).toBeVisible();
});
