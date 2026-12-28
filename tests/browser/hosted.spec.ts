// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { test, expect } from "@playwright/test";
import { PNG } from "pngjs";
import jsQR from "jsqr";
import { randomUUID } from "node:crypto";
test.skip(!process.env.TEST_HOST, "Only against isolated local instances");
test("two independent shops, real enrollment, checkout, concurrent redemption and recovery", async ({
  browser,
}) => {
  test.setTimeout(100000);
  const urls = process.env.TEST_SINGLE
    ? ["http://localhost:3000"]
    : ["http://localhost:3191", "http://localhost:3192"];
  const ids: string[] = [];
  for (const [i, url] of urls.entries()) {
    const page = await browser.newPage();
    const key = (i ? process.env.SECOND_CODE : process.env.SETUP_CODE)!;
    const brand = "Shop " + i;
    const email = "owner" + i + "@example.com";
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true }).first();
    let org: string | undefined;
    const post = (op: string, data: object = {}) =>
      page.request.post(url + "/api/v1/" + op, {
        headers: { Origin: url },
        data: { org, ...data },
      });
    await page.goto(url);
    const setup = (await (await post("boot")).json()).setup;
    const fill = async (k: string, v: string) =>
      page.locator("input[name=" + k + "]").fill(v, { timeout: 6000 });
    if (setup) {
      for (const [k, v] of Object.entries({
        key,
        name: "Test Owner",
        brand,
        store: "North",
        programName: "Coffee",
        reward: "Coffee",
      }))
        await fill(k, v);
    }
    await fill("email", email);
    await fill("password", key);
    await button("Continue").click();
    await expect(page.getByLabel("Program name")).toBeVisible({
      timeout: 7000,
    });
    if (!setup) {
      const orgs = (await (await post("load")).json()).orgs;
      const own = orgs.find((x: { name: string }) => x.name === brand);
      org = own.id;
      if (own && orgs[0].id !== own.id) {
        await page.locator(".org").click();
        await page.locator("dialog button").filter({ hasText: brand }).click();
        await expect(page.locator(".org")).toContainText(brand);
      }
    }
    await page.getByLabel("Program name").fill("Rewards " + i);
    await button("#165641").click();
    await button("Publish").click();
    await button("Confirm publication").click();
    const poster = page.locator(".poster > svg");
    await expect(poster).toBeVisible({ timeout: 6000 });
    const decode = (b: Buffer) => {
      const im = PNG.sync.read(b);
      return (
        jsQR(new Uint8ClampedArray(im.data), im.width, im.height)?.data || ""
      );
    };
    const join = decode(await poster.screenshot());
    expect(join.startsWith(url + "/join/")).toBe(true);
    const program = join.split("/").pop()!;
    ids.push(program);
    if (i) expect((await post("load", { program: ids[0] })).status()).toBe(403);
    const phone = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
    });
    await phone.goto(join);
    await phone.getByLabel("First name").fill("Fictional");
    await phone.getByRole("checkbox").check();
    await phone.getByText("Open web card").click();
    await expect(phone.locator(".pass")).toContainText("0 / 8");
    const qr = decode(await phone.locator(".barcode svg").screenshot());
    expect(qr.length).toBe(48);
    const customer = await (
      await phone.request.post(url + "/api/v1/card", {
        headers: { Origin: url },
        data: { program },
      })
    ).json();
    expect(
      (
        await phone.request.post(url + "/api/v1/operate", {
          headers: { Origin: url },
          data: { program, code: qr },
        })
      ).status(),
    ).toBe(403);
    await button("Scanner").click();
    await page.getByLabel("Member code").fill(customer.member.code);
    await button("Find card").click();
    await button("Add stamp").click();
    await expect(phone.locator(".pass")).toContainText("1 / 8", {
      timeout: 9000,
    });
    const member = customer.member.id;
    const operate = (revision: number, kind = "credit", id = randomUUID()) =>
      post("operate", {
        program,
        member,
        action: {
          id,
          revision,
          kind,
          amount: 1,
          store: "North",
          reason: "Test",
        },
      });
    const key2 = randomUUID();
    for (let r = 1; r < 8; r++)
      expect(
        (await operate(r, "credit", r === 1 ? key2 : randomUUID())).ok(),
      ).toBeTruthy();
    expect(
      (await (await operate(1, "credit", key2)).json()).member.balance,
    ).toBe(8);
    const results = await Promise.all([
      operate(8, "redeem"),
      operate(8, "redeem"),
    ]);
    expect(results.filter((x) => x.ok()).length).toBe(1);
    const after = await (await post("lookup", { code: qr })).json();
    expect(after.member.balance).toBe(0);
    expect(after.member.events.length).toBe(9);
    const recover = await browser.newPage();
    const result = await recover.request.post(url + "/api/v1/recover", {
      headers: { Origin: url },
      data: { program, key: customer.recovery },
    });
    expect((await result.json()).member.id).toBe(member);
    const invitation = (
      await (await post("invite", { role: "cashier" })).json()
    ).invitation;
    const cashier = await browser.newPage();
    const clerk = (op: string, data: object) =>
      cashier.request.post(url + "/api/v1/" + op, {
        headers: { Origin: url },
        data,
      });
    const signup = await clerk("onboard", {
      key: invitation,
      name: "Example Cashier",
      email: randomUUID() + "@example.com",
      password: randomUUID(),
    });
    expect(signup.ok()).toBe(true);
    expect((await clerk("publish", { program, version: 1 })).status()).toBe(
      403,
    );
    const found = await (await clerk("lookup", { code: qr })).json();
    expect(found.member.balance).toBe(0);
    expect(found.members).toBeUndefined();
    await cashier.close();
    const secondOrg = await (
      await post("organization", {
        brand: "Separate shop",
        currency: "USD",
        store: { name: "Central", address: "", zone: "UTC" },
        design: after.design,
      })
    ).json();
    expect((await post("load", { org: secondOrg.org, program })).status()).toBe(
      403,
    );
    expect(
      (await post("lookup", { org: secondOrg.org, code: qr })).status(),
    ).toBe(403);
    await page.close();
    await phone.close();
    await recover.close();
  }
  if (ids.length === 2) expect(ids[0] !== ids[1]).toBe(true);
});
