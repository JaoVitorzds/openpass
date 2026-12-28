// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { expect, it } from "vitest";
import { apply, cafe, sample, permitted } from "../../src/domain";
it("allows exactly one redemption per cycle", () => {
  const a = {
    id: "purchase",
    kind: "credit" as const,
    amount: 1,
    revision: 7,
    store: "A",
    reason: "Purchase",
  };
  const full = apply(sample().member!, cafe, a, "Ana");
  expect(full.balance).toBe(8);
  expect(apply(full, cafe, a, "Ana")).toBe(full);
  expect(() =>
    apply(full, cafe, { ...a, id: "extra", revision: 8 }, "Ana"),
  ).toThrow();
  const r = { ...a, id: "first", revision: 8, kind: "redeem" as const };
  const done = apply(full, cafe, r, "Ana");
  expect(done.balance).toBe(0);
  expect(() => apply(done, cafe, { ...r, id: "second" }, "Ana")).toThrow();
  expect(done.events.slice(0, 2).map((e) => e.balance)).toEqual([0, 8]);
});
it("separates roles", () => {
  expect(permitted("cashier", "edit")).toBe(false);
  expect(permitted("admin", "owner")).toBe(false);
  expect(permitted("unknown", "scan")).toBe(false);
});
