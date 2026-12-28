// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { z } from "zod";
import type { PoolClient } from "pg";
import {
  apply,
  permitted,
  type Member,
  type Design,
  type Entry,
} from "../src/domain";
import { random, check, digest } from "./db";
export type Program = {
  id: string;
  org: string;
  design: Design;
  live: Design;
  version: number;
  published: number;
};
export const name = z.string().trim().min(1).max(60);
export const branch = z.object({
  name,
  address: z.string().max(160),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  zone: name.refine((v) => {
    try {
      Intl.DateTimeFormat("en", { timeZone: v });
      return true;
    } catch {
      return false;
    }
  }),
});
export const action = z.object({
  id: z.uuid(),
  amount: z.number().int().min(1).max(100000000),
  revision: z.number().int().nonnegative(),
  kind: z.enum(["credit", "redeem", "debit", "reverse", "expire"]),
  reason: z.string().min(1).max(140),
  store: name,
});
export async function enroll(
  db: PoolClient,
  p: Program,
  customer: string,
  key: string,
) {
  const id = random();
  await db.query(
    "INSERT INTO member(id,org,program,name,qr,code,recovery,updated) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
    [
      id,
      p.org,
      p.id,
      name.parse(customer),
      random(),
      "OP-" + random().slice(0, 12).toUpperCase(),
      digest(p.id + key),
      Date.now(),
    ],
  );
  return id;
}
export async function readMember(
  db: PoolClient,
  p: Program,
  id: string,
  lock = false,
): Promise<Member> {
  const m = (
    await db.query(
      "SELECT id,name,code,qr,revision,balance,active,expires FROM member WHERE org=$1 AND program=$2 AND id=$3" +
        (lock ? " FOR UPDATE" : ""),
      [p.org, p.id, id],
    )
  ).rows[0];
  check(m, "Unknown card");
  const events = (
    await db.query(
      "SELECT entry FROM ledger WHERE member=$1 AND org=$2 ORDER BY revision DESC LIMIT 100",
      [m.id, p.org],
    )
  ).rows.map((x) => x.entry);
  const sync = (
    await db.query(
      "SELECT state FROM outbox WHERE member=$1 AND state IN ('pending','failed') LIMIT 1",
      [m.id],
    )
  ).rows[0]?.state;
  return { ...m, events, sync, expires: Number(m.expires) || undefined };
}
export async function enqueue(
  db: PoolClient,
  p: Program,
  m: Member,
  entry?: Entry,
) {
  const { options } = (
    await db.query("SELECT options FROM org WHERE id=$1", [p.org])
  ).rows[0];
  for (const target of ["apple", "google", "webhook"])
    if (options[target] && (entry || target !== "webhook"))
      await db.query(
        "INSERT INTO outbox(org,program,member,revision,target,payload) VALUES($1,$2,$3,$4,$5,$6)",
        [p.org, p.id, m.id, m.revision, target, entry],
      );
}
export async function operate(
  db: PoolClient,
  p: Program,
  id: string,
  input: unknown,
  role: string,
  by: string,
  actor: string,
) {
  const a = action.parse(input);
  check(p.live && permitted(role, "scan"));
  if (a.kind === "expire")
    check(
      (actor === "system" && role === "system") ||
        (role === "owner" && actor === "system"),
    );
  else if (!["credit", "redeem"].includes(a.kind))
    check(permitted(role, "edit"));
  const m = await readMember(db, p, id, true);
  const duplicate = (
    await db.query("SELECT entry,actor FROM ledger WHERE org=$1 AND id=$2", [
      p.org,
      a.id,
    ])
  ).rows[0];
  if (duplicate) {
    check(
      duplicate.entry.member === id && duplicate.actor === actor,
      "Idempotency conflict",
    );
    return;
  }
  check(m.active && m.revision === a.revision, "Refresh the card");
  if (m.expires && m.expires <= Date.now())
    check(a.kind === "expire", "Expired balance. Refresh shortly.");
  const next = apply(m, p.live, a, by);
  await db.query(
    "INSERT INTO ledger(org,program,member,id,revision,version,actor,entry) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
    [p.org, p.id, id, a.id, next.revision, p.published, actor, next.events[0]],
  );
  await db.query(
    "UPDATE member SET balance=$2,revision=$3,expires=$4,updated=$5 WHERE id=$1",
    [id, next.balance, next.revision, next.expires, Date.now()],
  );
  await enqueue(db, p, next, next.events[0]);
}
