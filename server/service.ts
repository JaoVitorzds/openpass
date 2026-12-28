// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { z } from "zod";
import type { PoolClient } from "pg";
import { auth, check, digest, random, same, url } from "./db";
import {
  name,
  branch,
  enroll,
  readMember,
  operate,
  enqueue,
  type Program,
} from "./business";
import { schema, cafe, permitted, type State } from "../src/domain";
import { configuration } from "./providers";
type Body = Record<string, unknown>;
type SetCookie = (name: string, value: string) => void;
const profile = z.object({
  name,
  email: z.email(),
  password: z.string().min(12).max(128),
});
const orgSchema = z.object({
  brand: name,
  currency: z.string().regex(/^[A-Z]{3}$/),
  store: branch,
  design: schema,
});
async function create(db: PoolClient, account: string, data: Body) {
  const b = orgSchema.parse(data),
    org = random(),
    id = random();
  await db.query(
    "INSERT INTO org(id,name,currency,zone,stores) VALUES($1,$2,$3,$4,$5)",
    [org, b.brand, b.currency, b.store.zone, JSON.stringify([b.store])],
  );
  await db.query("INSERT INTO staff VALUES($1,$2,'owner')", [org, account]);
  await db.query("INSERT INTO program(id,org,design) VALUES($1,$2,$3)", [
    id,
    org,
    b.design,
  ]);
  return { org, program: id };
}
export async function onboard(db: PoolClient, b: Body) {
  await db.query("SELECT pg_advisory_xact_lock(1971)");
  const setup = !(await db.query("SELECT 1 FROM installation")).rowCount;
  const key = name.parse(b.key);
  if (setup) {
    check(!!process.env.SETUP_CODE && same(key, process.env.SETUP_CODE));
    orgSchema.parse(b);
    await db.query("INSERT INTO installation VALUES(1,$1,$2)", [
      name.parse(b.system),
      b.pt ? "pt" : "en",
    ]);
  }
  const invite = setup
    ? null
    : (
        await db.query(
          "DELETE FROM invite WHERE hash=$1 AND expires>now() RETURNING *",
          [digest(key)],
        )
      ).rows[0];
  check(setup || invite);
  const { user } = await auth().api.signUpEmail({ body: profile.parse(b) });
  if (setup) await create(db, user.id, b);
  else
    await db.query("INSERT INTO staff VALUES($1,$2,$3)", [
      invite.org,
      user.id,
      invite.role,
    ]);
}
export async function publicCard(
  db: PoolClient,
  op: string,
  b: Body,
  cookie: string,
  set: SetCookie,
) {
  const p: Program = (
    await db.query(
      "SELECT * FROM program WHERE id=$1 AND live IS NOT NULL FOR SHARE",
      [name.parse(b.program)],
    )
  ).rows[0];
  check(p, "Program not published");
  const { options, currency } = (
    await db.query("SELECT options,currency FROM org WHERE id=$1", [p.org])
  ).rows[0];
  const state: State = {
    design: p.live,
    live: p.live,
    id: p.id,
    org: p.org,
    orgName: p.live.brand,
    orgs: [],
    stores: [],
    programs: [],
    role: "customer",
    operator: "",
    join: url + "/join/" + p.id,
    version: p.published,
    currency,
    apple: !!options.apple,
    google: !!options.google,
  };
  if (op === "join") return state;
  const key = op === "recover" ? z.string().length(48).parse(b.key) : cookie;
  let id =
    key &&
    (
      await db.query("SELECT id FROM member WHERE program=$1 AND recovery=$2", [
        p.id,
        digest(p.id + key),
      ])
    ).rows[0]?.id;
  let recovery = key;
  if (!id && op === "enroll") {
    check(b.consent === true);
    recovery = random();
    id = await enroll(db, p, name.parse(b.name), recovery);
  }
  check(id, "Use your recovery code");
  if (["enroll", "recover"].includes(op)) set("op-" + p.id, recovery);
  if (op === "rotate") {
    await db.query("UPDATE member SET qr=$2,code=$3,updated=$4 WHERE id=$1", [
      id,
      random(),
      "OP-" + random().slice(0, 12).toUpperCase(),
      Date.now(),
    ]);
    await enqueue(db, p, await readMember(db, p, id));
  }
  state.member = await readMember(db, p, id);
  state.member.events = state.member.events.map((e) => ({
    ...e,
    by: p.live.brand,
    reason: e.kind === "redeem" ? p.live.reward : "",
  }));
  return { ...state, recovery };
}
export async function service(
  db: PoolClient,
  op: string,
  b: Body,
  user: { id: string; name: string },
): Promise<State> {
  const orgs = (
    await db.query(
      "SELECT o.id,o.name,s.role FROM org o JOIN staff s ON o.id=s.org WHERE s.account=$1 ORDER BY o.id",
      [user.id],
    )
  ).rows;
  const org = orgs.find((o) => !b.org || o.id === b.org);
  check(org);
  if (op === "organization") {
    check(org.role === "owner");
    const created = await create(db, user.id, b);
    return (await service(db, "load", created, user)) as State;
  }
  const role = org.role,
    edit = permitted(role, "edit"),
    manage = permitted(role, "manage"),
    owner = role === "owner";
  const exec = async (q: string, ...v: unknown[]) =>
    (await db.query(q, v)).rows;
  const o = (
    await exec(
      "SELECT * FROM org WHERE id=$1 " +
        (["branch", "wallet"].includes(op) ? "FOR UPDATE" : "FOR SHARE"),
      org.id,
    )
  )[0];
  let id = b.program;
  if (op === "new") {
    check(edit);
    id = random();
    await exec(
      "INSERT INTO program(id,org,design) VALUES($1,$2,$3)",
      id,
      o.id,
      { ...cafe, name: name.parse(b.name), brand: o.name },
    );
  }
  if (op === "lookup") {
    id = (
      await exec(
        "SELECT program FROM member WHERE org=$1 AND (code=$2 OR qr=$2)",
        o.id,
        name.parse(b.code),
      )
    )[0]?.program;
    check(id, "Unknown card");
  }
  const p: Program = (
    await exec(
      "SELECT * FROM program WHERE org=$1 AND ($2::text IS NULL OR id=$2) ORDER BY id LIMIT 1 " +
        (["publish", "draft"].includes(op) ? "FOR UPDATE" : "FOR SHARE"),
      o.id,
      id || null,
    )
  )[0];
  check(p);
  let memberId = "",
    invitation = "";
  const stores: z.infer<typeof branch>[] = o.stores;
  if (["draft", "publish"].includes(op)) {
    check(edit && b.version === p.version, "Version conflict. Reload.");
    if (op === "draft") {
      p.design = schema.parse(b.design);
      await exec(
        "UPDATE program SET design=$1,version=version+1 WHERE id=$2",
        p.design,
        p.id,
      );
      p.version++;
    } else {
      if (
        p.live &&
        (p.live.goal !== p.design.goal || p.live.mode !== p.design.mode)
      )
        check(
          !(
            await exec(
              "SELECT 1 FROM member WHERE program=$1 AND balance>0 LIMIT 1",
              p.id,
            )
          ).length,
          "Active balances. Create a new program.",
        );
      if (p.published !== p.version) {
        p.live = p.design;
        await exec(
          "INSERT INTO publication(program,version,design,actor) VALUES($1,$2,$3,$4)",
          p.id,
          p.version,
          p.design,
          user.id,
        );
        await exec(
          "UPDATE program SET live=design,published=version WHERE id=$1",
          p.id,
        );
        await exec(
          "UPDATE member SET updated=$1 WHERE program=$2",
          Date.now(),
          p.id,
        );
        for (const target of ["apple", "google"])
          if (o.options[target])
            await exec(
              "INSERT INTO outbox(org,program,member,revision,target) SELECT org,program,id,revision,$2 FROM member WHERE program=$1",
              p.id,
              target,
            );
      }
    }
  }
  if (op === "lookup")
    memberId = (
      await exec(
        "SELECT id FROM member WHERE program=$1 AND (code=$2 OR qr=$2)",
        p.id,
        b.code,
      )
    )[0]?.id;
  if (["operate", "retry", "suspend", "anonymize"].includes(op)) {
    memberId = name.parse(b.member);
    if (op === "operate") {
      check(
        stores.some((v) => v.name === (b.action as { store: string }).store),
      );
      await operate(db, p, memberId, b.action, role, user.name, user.id);
    } else if (op === "retry") {
      check(edit);
      await exec(
        "UPDATE outbox SET state='pending' WHERE org=$1 AND program=$2 AND member=$3 AND state='failed'",
        o.id,
        p.id,
        memberId,
      );
    } else {
      check(manage);
      await readMember(db, p, memberId, true);
      if (op === "suspend")
        await exec(
          "UPDATE member SET active=NOT active,updated=$2 WHERE id=$1",
          memberId,
          Date.now(),
        );
      else
        await exec(
          "UPDATE member SET active=false,name='Anonymous',qr=$2,recovery=$3,updated=$4 WHERE id=$1",
          memberId,
          random(),
          random(),
          Date.now(),
        );
      await enqueue(db, p, await readMember(db, p, memberId));
    }
  }
  if (op === "import") {
    check(manage && p.live);
    const names = z.array(name).min(1).max(250).parse(b.names);
    for (const n of names) await enroll(db, p, n, random());
  }
  if (op === "invite") {
    check(manage);
    const r = z.enum(["admin", "manager", "cashier"]).parse(b.role);
    check(owner || r !== "admin");
    invitation = random();
    await exec(
      "INSERT INTO invite VALUES($1,$2,$3,now()+interval '24 hours')",
      digest(invitation),
      o.id,
      r,
    );
  }
  if (op === "remove") {
    check(owner);
    await exec(
      "DELETE FROM staff WHERE org=$1 AND account=$2 AND role<>'owner'",
      o.id,
      name.parse(b.id),
    );
  }
  if (op === "branch") {
    check(manage);
    const next = branch.parse(b.store);
    const index = stores.findIndex((v) => v.name === next.name);
    if (index === -1) {
      check(stores.length < 10, "Maximum 10 stores");
      stores.push(next);
    } else {
      check(b.replace === true, "Store name already in use");
      stores[index] = next;
    }
    await exec(
      "UPDATE org SET stores=$2 WHERE id=$1",
      o.id,
      JSON.stringify(stores),
    );
  }
  if (op === "branch") {
    await exec("UPDATE member SET updated=$1 WHERE org=$2", Date.now(), o.id);
    for (const target of ["apple", "google"])
      if (o.options[target])
        await exec(
          "INSERT INTO outbox(org,program,member,revision,target) SELECT org,program,id,revision,$2 FROM member WHERE org=$1",
          o.id,
          target,
        );
  }
  let report;
  if (op === "wallet") {
    check(owner);
    const provider = z.enum(["google", "apple", "webhook"]).parse(b.provider);
    if (b.enabled) {
      report = await configuration(o.id, provider);
      check(report.ready, "Check mounted secrets and HTTPS");
    }
    o.options[provider] = b.enabled === true;
    await exec("UPDATE org SET options=$2 WHERE id=$1", o.id, o.options);
  }
  if (op === "test") {
    check(manage);
    report = await configuration(
      o.id,
      z.enum(["google", "apple", "webhook"]).parse(b.provider),
    );
  }
  const programs = await exec(
    "SELECT id,design FROM program WHERE org=$1 ORDER BY id",
    o.id,
  );
  const member = memberId ? await readMember(db, p, memberId) : undefined;
  if (member && !edit)
    member.events = member.events
      .slice(0, 2)
      .map((e) => ({ ...e, reason: "", by: "" }));
  const members = edit
    ? await exec(
        "SELECT id,name,code,balance,active FROM member WHERE program=$1 ORDER BY name",
        p.id,
      )
    : undefined;
  const events = edit
    ? (
        await exec(
          "SELECT entry FROM ledger WHERE program=$1 ORDER BY (entry->>'at')::bigint DESC",
          p.id,
        )
      ).map((x) => x.entry)
    : undefined;
  const team = manage
    ? await exec(
        'SELECT u.id,u.name,s.role FROM staff s JOIN "user" u ON u.id=s.account WHERE s.org=$1',
        o.id,
      )
    : undefined;
  const state: State = {
    id: p.id,
    org: o.id,
    orgName: o.name,
    orgs,
    operator: user.name,
    role,
    currency: o.currency,
    stores: stores.map((v) => v.name),
    programs: edit ? programs : [],
    design: edit ? p.design : p.live || cafe,
    live: p.live,
    version: p.version,
    join: url + "/join/" + p.id,
    member,
  };
  return {
    ...state,
    branches: manage ? stores : undefined,
    invitation,
    team,
    events,
    members,
    report,
    options: manage
      ? o.options
      : { apple: !!o.options.apple, google: !!o.options.google },
  } as State;
}
