// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { Pool, type PoolClient } from "pg";
import { randomBytes, createHmac, timingSafeEqual } from "node:crypto";
import { betterAuth } from "better-auth";
import nodemailer from "nodemailer";
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 12,
});
export const url = process.env.PUBLIC_URL || "http://localhost:3000";
export const secret = () => {
  const key = process.env.APP_SECRET;
  if (!key || key.length < 32) throw Error("Missing server secret");
  return key;
};
export const random = () => randomBytes(24).toString("hex");
export const digest = (s: string) =>
  createHmac("sha256", secret()).update(s).digest("hex");
export const same = (a: string, b: string) =>
  timingSafeEqual(Buffer.from(digest(a)), Buffer.from(digest(b)));
export function auth() {
  return betterAuth({
    secret: secret(),
    baseURL: url,
    database: pool,
    telemetry: { enabled: false },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, token }) => {
        if (process.env.SMTP_URL)
          await nodemailer.createTransport(process.env.SMTP_URL).sendMail({
            from: process.env.MAIL_FROM,
            to: user.email,
            subject: "OpenPass",
            text: url + "/#reset=" + token,
          });
      },
    },
    rateLimit: { enabled: true },
  });
}
export class Problem extends Error {}
export function check(ok: unknown, msg = "Access denied"): asserts ok {
  if (!ok) throw new Problem(msg);
}
export async function tx<T>(run: (db: PoolClient) => Promise<T>) {
  const c = await pool.connect();
  try {
    await c.query("BEGIN");
    const result = await run(c);
    await c.query("COMMIT");
    return result;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
export async function limit(bucket: string, count = 80) {
  const r = await pool.query(
    "INSERT INTO limits(hash,until) VALUES($1,now()+interval '1 minute') ON CONFLICT(hash) DO UPDATE SET total=CASE WHEN limits.until<now() THEN 1 ELSE limits.total+1 END,until=CASE WHEN limits.until<now() THEN excluded.until ELSE limits.until END RETURNING total",
    [digest(bucket)],
  );
  check(r.rows[0].total <= count, "Too many requests. Wait one minute.");
}
