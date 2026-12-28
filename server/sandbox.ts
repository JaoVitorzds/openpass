// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { check, random, tx, url, digest } from "./db";
import { apply, schema, sample, populate, type State } from "../src/domain";
import { action } from "./business";
export function sandbox(
  b: Record<string, unknown>,
  id: string,
  set: (name: string, v: string) => void,
) {
  return tx(async (db) => {
    const row =
      id &&
      (
        await db.query(
          "SELECT * FROM sandbox WHERE id=$1 AND until>now() FOR UPDATE",
          [digest(id)],
        )
      ).rows[0];
    let s: State = row ? row.data : populate(sample());
    if (!row || b.op === "reset") {
      const key = random();
      set("sandbox", key);
      s = populate(sample());
      s.join = url + "/demo/?view=join";
      await db.query(
        "INSERT INTO sandbox(id,data,until) VALUES($1,$2,now()+interval '2 hours')",
        [digest(key), s],
      );
      return s;
    }
    check(row.uses < 500, "Reset demo");
    if (b.op === "draft") {
      check(s.version === b.version);
      s.design = schema.parse(b.design);
      s.version++;
    }
    if (b.op === "publish") {
      check(
        s.version === b.version &&
          s.samples!.every((x) => x.balance <= s.design.goal),
      );
      s.live = s.design;
    }
    const m = s.samples!.find((x) =>
      b.op === "lookup"
        ? x.code === b.code
        : x.id === (b.member || s.member?.id),
    );
    check(m, "Unknown card");
    if (b.op === "operate")
      Object.assign(m, apply(m, s.live!, action.parse(b.action), s.operator));
    s.member = m;
    populate(s);
    await db.query("UPDATE sandbox SET data=$2,uses=uses+1 WHERE id=$1", [
      digest(id),
      s,
    ]);
    return s;
  });
}
