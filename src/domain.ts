// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { z } from "zod";
export const colors = ["#2445E5", "#165641", "#B34525", "#532452", "#242424"];
const label = z.string().trim().min(1).max(60);
const image = z
  .string()
  .max(320000)
  .regex(/^$|^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+=*$/);
export const schema = z.object({
  brand: label,
  name: label,
  reward: label,
  color: z.string().regex(/^#[\da-f]{6}$/i),
  goal: z.number().int().min(2).max(10000),
  logo: image,
  art: image,
  info: z.string().max(500),
  link: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
  mode: z.enum(["stamps", "points", "visits", "membership"]),
  rate: z.number().int().min(1).max(1000),
  bonus: z.number().int().min(0).max(1000),
  days: z.number().int().min(0).max(3650),
  tier: z.string().max(40),
});
export type Design = z.infer<typeof schema>;
export const cafe: Design = {
  brand: "Café Aurora",
  name: "Morning Club",
  reward: "Free coffee",
  color: colors[0],
  goal: 8,
  logo: "",
  art: "",
  info: "",
  link: "",
  mode: "stamps",
  rate: 1,
  bonus: 0,
  days: 0,
  tier: "",
};
export type Entry = {
  id: string;
  kind: string;
  at: number;
  by: string;
  balance: number;
  change: number;
  reason: string;
  store: string;
  member: string;
  amount?: number;
};
export type Member = {
  id: string;
  name: string;
  code: string;
  qr: string;
  balance: number;
  revision: number;
  active: boolean;
  events: Entry[];
  sync?: string;
  expires?: number;
};
export type State = {
  design: Design;
  live: Design | null;
  version: number;
  id: string;
  org: string;
  orgName: string;
  role: string;
  operator: string;
  members?: Pick<Member, "name" | "balance" | "code" | "active" | "id">[];
  samples?: Member[];
  team?: { name: string; id: string; role: string }[];
  invitation?: string;
  report?: { ready: boolean; expires?: string };
  options?: Record<string, boolean>;
  recovery?: string;
  events?: Entry[];
  join: string;
  member?: Member;
  currency: string;
  apple?: boolean;
  google?: boolean;
  stores: string[];
  branches?: {
    name: string;
    address: string;
    zone: string;
    latitude?: number;
    longitude?: number;
  }[];
  programs: { id: string; design: Design }[];
  orgs: { id: string; name: string }[];
};
export type Action = {
  kind: "credit" | "redeem" | "debit" | "reverse" | "expire";
  id: string;
  revision: number;
  amount: number;
  reason: string;
  store: string;
};
export function permitted(
  role: string,
  task: "scan" | "edit" | "manage" | "owner",
) {
  return (
    ["cashier", "manager", "admin", "owner"].indexOf(role) >=
    ["scan", "edit", "manage", "owner"].indexOf(task)
  );
}
export function apply(
  m: Member,
  d: Design,
  a: Action,
  by: string,
  at = Date.now(),
): Member {
  if (m.events.some((e) => e.id === a.id)) return m;
  if (!m.active || a.revision !== m.revision) throw Error("Refresh the card");
  const last = m.events[0],
    n = m.balance;
  let balance = n;
  if (a.kind === "credit") {
    if (n >= d.goal) throw Error("Reward pending");
    const units =
      d.mode === "points" ? Math.floor((a.amount * d.rate) / 100) : 1;
    if (!units) throw Error("Amount too small");
    balance = Math.min(d.goal, n + units + (m.revision === 0 ? d.bonus : 0));
  } else if (a.kind === "redeem") {
    if (n < d.goal) throw Error("Reward unavailable");
    balance = 0;
  } else if (a.kind === "reverse") {
    if (!last || last.kind === "reverse" || last.kind === "expire")
      throw Error("Cannot reverse");
    balance -= last.change;
  } else if (a.kind === "expire") balance = 0;
  else balance -= a.amount;
  if (
    !Number.isSafeInteger(balance) ||
    balance < 0 ||
    balance > d.goal ||
    a.amount < 0
  )
    throw Error("Invalid amount");
  const e = {
    ...a,
    member: m.id,
    by,
    at,
    kind:
      a.kind === "credit" && ["visits", "membership"].includes(d.mode)
        ? "visit"
        : a.kind,
    balance,
    change: balance - n,
  };
  return {
    ...m,
    revision: m.revision + 1,
    balance,
    events: [e, ...m.events],
    expires: balance && d.days ? at + d.days * 86400000 : undefined,
  };
}
export function sample(): State {
  const id = "aurora";
  return {
    id,
    org: id,
    orgName: cafe.brand,
    role: "owner",
    operator: "Ana Lima",
    design: cafe,
    live: cafe,
    version: 0,
    join: "",
    currency: "USD",
    stores: ["Downtown"],
    programs: [{ id, design: cafe }],
    orgs: [{ id, name: cafe.brand }],
    member: {
      id: "lia",
      name: "Lia Costa",
      code: "MC-03842157",
      qr: "MC-03842157",
      active: true,
      revision: 7,
      balance: 7,
      events: Array.from({ length: 7 }, (_, i) => ({
        id: String(i),
        kind: "credit",
        store: "Downtown",
        member: "lia",
        change: 1,
        balance: 7 - i,
        by: "Ana Lima",
        at: Date.now() - (i + 1) * 86400000,
        reason: "Morning Club",
      })),
    },
  };
}
export function ink(color: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return l <= 0.167 ? "#FFF6E3" : l <= 0.179 ? "#FFFFFF" : "#000000";
}
export function populate(s: State) {
  if (!s.samples) {
    s.samples = [
      s.member!,
      ...[
        ["Noah Silva", 4],
        ["Mia Santos", 8],
        ["Theo Park", 2],
      ].map(([label, n], i) => {
        const id = "guest" + i,
          code = "MC-0192743" + i;
        return {
          ...s.member!,
          id,
          code,
          name: String(label),
          balance: +n,
          revision: +n,
          events: Array.from({ length: +n }, (_, j) => ({
            id: id + "-" + j,
            kind: "credit",
            store: "Downtown",
            member: id,
            reason: "Morning Club",
            at: Date.now() - ((j + 1) * 2 + i) * 43200000,
            by: "Ana Lima",
            change: 1,
            balance: +n - j,
          })),
        };
      }),
    ];
  }
  s.members = s.samples;
  s.events = s.samples.flatMap((x) => x.events).sort((a, b) => b.at - a.at);
  return s;
}
