// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { Queue, Worker } from "bullmq";
import { randomUUID } from "node:crypto";
import { pool, tx, check } from "./db";
import { operate } from "./business";
import {
  AppleWalletProvider,
  GoogleWalletProvider,
  deliverHook,
} from "./providers";
const connection = { url: process.env.REDIS_URL || "redis://redis:6379" };
const queue = new Queue("delivery", { connection });
const worker = new Worker(
  "delivery",
  async (job) =>
    tx(async (db) => {
      const row = (
        await db.query(
          "SELECT * FROM outbox WHERE id=$1 AND state='pending' FOR UPDATE",
          [job.data.id],
        )
      ).rows[0];
      if (!row) return;
      await db.query("SELECT pg_advisory_xact_lock(hashtext($1))", [
        row.member,
      ]);
      const p = (
        await db.query(
          "SELECT m.*,p.live,o.options,o.stores,i.language FROM member m JOIN program p ON p.id=m.program JOIN org o ON o.id=m.org CROSS JOIN installation i WHERE m.id=$1 AND m.org=$2 AND m.program=$3",
          [row.member, row.org, row.program],
        )
      ).rows[0];
      check(p);
      let state = "disabled";
      if (p.options[row.target]) {
        if (row.target === "webhook") {
          await deliverHook(p.org, row.id, row.payload);
          state = "accepted";
        } else if (p.revision !== row.revision) state = "superseded";
        else
          state = await (
            row.target === "apple"
              ? new AppleWalletProvider()
              : new GoogleWalletProvider()
          ).sync(p);
      }
      await db.query("UPDATE outbox SET state=$2 WHERE id=$1", [row.id, state]);
    }),
  { connection, concurrency: 4 },
);
worker.on("failed", async (job) => {
  if (job && job.attemptsMade >= 5)
    await pool.query(
      "UPDATE outbox SET state='failed' WHERE id=$1 AND state='pending'",
      [job.data.id],
    );
});
worker.on("error", () => console.error("Worker temporarily unavailable"));
async function poll() {
  try {
    for (const row of (
      await pool.query(
        "SELECT id FROM outbox WHERE state='pending' ORDER BY id LIMIT 100",
      )
    ).rows)
      await queue.add(
        "sync",
        { id: row.id },
        {
          jobId: "event-" + row.id,
          attempts: 5,
          backoff: { type: "exponential", delay: 3000 },
          removeOnComplete: true,
          removeOnFail: true,
        },
      );
    for (const row of (
      await pool.query(
        "SELECT * FROM member WHERE active AND expires<$1 LIMIT 100",
        [Date.now()],
      )
    ).rows)
      await tx(async (db) => {
        const p = (
          await db.query("SELECT * FROM program WHERE id=$1 FOR SHARE", [
            row.program,
          ])
        ).rows[0];
        await operate(
          db,
          p,
          row.id,
          {
            id: randomUUID(),
            amount: 1,
            kind: "expire",
            revision: row.revision,
            store: "System",
            reason: "Inactivity",
          },
          "owner",
          "System",
          "system",
        );
      });
    await pool.query(
      "DELETE FROM limits WHERE until<now();DELETE FROM sandbox WHERE until<now();DELETE FROM invite WHERE expires<now()",
    );
  } catch {
    console.error("Retrying background work");
  } finally {
    setTimeout(poll, 4000);
  }
}
poll();
