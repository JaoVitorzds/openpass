// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { it, expect, vi } from "vitest";
import { proximity } from "../../src/progress";
import { cafe, sample, apply } from "../../src/domain";
import {
  googlePayload,
  locations,
  MockWalletProvider,
  type Pass,
} from "../../server/providers";
const p: Pass = {
  id: "member",
  org: "shop",
  program: "rewards",
  live: cafe,
  balance: 7,
  code: "sample",
  qr: "opaque",
  active: true,
  language: "pt",
  revision: 7,
  stores: [
    { name: "North", address: "", latitude: -10, longitude: -38, zone: "UTC" },
  ],
};
it("uses the current balance for nearby text, with no location tracking", () => {
  expect(locations(p)[0].relevantText).toContain("Falta 1 carimbo");
  expect(proximity({ ...p, balance: 8 })).toContain("disponível");
  expect(proximity({ ...p, balance: 0 })).toContain("Faltam 8 carimbos");
  expect(locations({ ...p, stores: [] })).toHaveLength(0);
});
it("links one object to one class and uses the opaque identifier", () => {
  const { loyaltyClass, loyaltyObject } = googlePayload(
    p,
    "123",
    "https://example.org/logo",
  );
  expect(loyaltyObject.classId).toBe(loyaltyClass.id);
  expect(loyaltyObject.barcode.value).toBe(p.qr);
  expect(loyaltyObject.merchantLocations).toEqual([
    { latitude: -10, longitude: -38 },
  ]);
});
it("keeps a confirmed credit across simulated delivery failure and retry", async () => {
  const provider = new MockWalletProvider(),
    job = vi.spyOn(provider, "sync").mockRejectedValueOnce(Error("offline"));
  const m = apply(
    sample().member!,
    cafe,
    {
      id: "one",
      kind: "credit",
      revision: 7,
      store: "A",
      reason: "purchase",
      amount: 1,
    },
    "Ana",
  );
  await expect(provider.sync()).rejects.toThrow();
  expect(m.balance).toBe(8);
  await expect(provider.sync()).resolves.toBe("simulated");
  expect(job).toHaveBeenCalledTimes(2);
  expect(m.events.filter((e) => e.id === "one")).toHaveLength(1);
});
