// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve, relative } from "node:path";
import { PNG } from "pngjs";
import jsQR from "jsqr";
test("static export under an unrelated subdirectory with direct reloads", async ({
  page,
}) => {
  const root = resolve("showcase/dist");
  for (const name of ["LICENSE", "NOTICE"]) {
    expect(
      readFileSync(resolve(root, name + ".txt"), "utf8").replaceAll(
        "\r\n",
        "\n",
      ),
    ).toBe(readFileSync(name, "utf8").replaceAll("\r\n", "\n"));
  }
  const site = "https://fork.example/roasters/";
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(site)) return route.abort();
    const path = resolve(
      root,
      url.pathname.slice("/roasters/".length) +
        (url.pathname.endsWith("/") ? "index.html" : ""),
    );
    if (relative(root, path).startsWith("..")) return route.abort();
    return route.fulfill({ path });
  });
  await page.goto(site);
  await expect(
    page.getByRole("link", { name: "Try the demo" }).first(),
  ).toBeVisible();
  if (process.env.GITHUB_REPOSITORY)
    await expect(
      page.getByRole("link", { name: "View on GitHub" }),
    ).toHaveAttribute(
      "href",
      "https://github.com/" + process.env.GITHUB_REPOSITORY,
    );
  await page
    .locator("figure img")
    .evaluate((img: HTMLImageElement) => img.decode());
  await page.goto(site + "demo/?view=share");
  await page.reload();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".poster")).toBeVisible();
  await expect(page.locator(".shareGrid section")).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  const png = PNG.sync.read(await page.locator(".poster>svg").screenshot());
  expect(
    jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data,
  ).toBe(site + "demo/?view=join");
  expect(
    await page
      .locator("link[rel=icon]")
      .first()
      .evaluate((element: HTMLLinkElement) => element.href),
  ).toBe(site + "favicon.png");
});
