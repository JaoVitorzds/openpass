// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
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
  await click("Skip tour");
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
  await second.getByText("Skip tour").click();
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
test("profile leads to the selected card and returns to the same member", async ({
  page,
  isMobile,
}) => {
  await page.goto("./demo/");
  await page.getByText("Skip tour").click();
  const click = (name: string) =>
    page
      .getByRole("button", { name, exact: true })
      .filter({ visible: true })
      .first()
      .click();
  const shot = async (name: string) => {
    if (process.env.CAPTURE)
      await page.screenshot({
        path: "docs/" + name + (isMobile ? "-phone" : "") + ".png",
      });
  };
  if (isMobile) await click("Menu");
  await click("Português do Brasil");
  await click("Clientes");
  await page.evaluate(() => document.fonts.ready);
  await shot("members");
  await page.getByLabel("Buscar").fill("Noah");
  await page.getByText("Noah Silva").click();
  await shot("profile");
  await click("Abrir caixa");
  await expect(page.getByRole("heading", { name: "Noah Silva" })).toBeVisible();
  await click("Adicionar carimbo");
  await expect(page.locator(".pass")).toContainText("5 / 8");
  await click("Back");
  await expect(page.getByRole("heading", { name: "Noah Silva" })).toBeVisible();
  await click("Ver cartão web");
  await expect(page.locator(".pass")).toContainText("5 / 8");
});

test("guided tour and first visit", async ({ page }) => {
  await page.goto("./demo/");
  const click = (name: string) =>
    page
      .getByRole("button", { name, exact: true })
      .filter({ visible: true })
      .first()
      .click({ timeout: 5000 });
  await click("Start");
  for (let i = 0; i < 5; i++) await click("Next");
  await click("Add stamp");
  await click("Redeem coffee");
  await click("Confirm");
  await expect(page.getByText("Check the receipt")).toBeVisible();
  await click("Next");
  await click("Finish");
  await page.reload();
  await expect(page.getByText("Saved locally")).toBeVisible();
  await expect(page.getByText("Skip tour")).toHaveCount(0);
});
test("shop QR, NFC instructions and cashier entry", async ({
  page,
  isMobile,
  baseURL,
}) => {
  await page.goto("./demo/?view=share");
  const shot = async (name: string) => {
    if (process.env.CAPTURE)
      await page.screenshot({
        path: "docs/" + name + (isMobile ? "-phone" : "") + ".png",
        fullPage: true,
      });
  };
  const png = PNG.sync.read(await page.locator(".poster>svg").screenshot());
  expect(
    jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data,
  ).toBe(new URL("demo/?view=join", baseURL).href);
  await expect(page.getByText("Use an NFC tag")).toBeVisible();
  await shot("shop");
  if (isMobile) await page.getByLabel("Menu", { exact: true }).click();
  await page.getByRole("button", { name: "Scanner", exact: true }).click();
  await shot("register");
  await page.getByText("Lia Costa").click();
  await shot("checkout");
});
test("settings: language, theme, nearby simulation and reset confirmation", async ({
  page,
  isMobile,
}) => {
  const click = (name: string) =>
    page
      .getByRole("button", { name, exact: true })
      .filter({ visible: true })
      .first()
      .click({ timeout: 6000 });
  await page.goto("./demo/?view=settings");
  await click("Português do Brasil");
  await page.evaluate(() => document.fonts.ready);
  if (process.env.CAPTURE)
    await page.screenshot({
      path: "docs/settings" + (isMobile ? "-phone" : "") + ".png",
    });
  await click("Escuro");
  await page.reload();
  await expect(page.getByRole("button", { name: "Escuro" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await click("Carteiras");
  await expect(page.getByText(/Falta 1 carimbo/)).toBeVisible();
  await page.getByRole("slider").fill("8");
  await expect(page.getByText("Café grátis disponível")).toBeVisible();
  await click("Demo e ajuda");
  await page.locator(".preferences .danger").click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("landing preview stays on page and action arrows align in both languages", async ({
  page,
  isMobile,
}) => {
  await page.goto("./");
  const start = page.url();
  for (const language of ["English", "Português do Brasil"]) {
    await page.getByRole("button", { name: language }).click();
    await page.evaluate(() => document.fonts.ready);
    const preview = page.locator(isMobile ? "figure .pass" : "figure img");
    await expect(preview).toBeVisible();
    if (!isMobile) {
      await expect(preview).toHaveAttribute(
        "src",
        language === "English" ? "./studio.png" : "./studio-pt.png",
      );
      await preview.evaluate((image: HTMLImageElement) => image.decode());
    }
    await preview.click();
    await expect(page).toHaveURL(start);
    const arrows = await page
      .locator("#wallets .btn svg")
      .evaluateAll((icons) =>
        icons.map((icon) => {
          const arrow = icon.getBoundingClientRect();
          const button = icon.parentElement!.getBoundingClientRect();
          return {
            top: arrow.top,
            offset:
              arrow.top + arrow.height / 2 - button.top - button.height / 2,
          };
        }),
      );
    expect(arrows).toHaveLength(3);
    for (const arrow of arrows) {
      expect(Math.abs(arrow.offset)).toBeLessThan(1);
      if (!isMobile)
        expect(Math.abs(arrow.top - arrows[0].top)).toBeLessThan(1);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.locator(".intro .primary").click();
  await expect(page.getByText("Pular guia")).toBeVisible();
});
