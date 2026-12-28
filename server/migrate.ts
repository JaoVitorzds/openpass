// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { getMigrations } from "better-auth/db/migration";
import { auth, pool, url } from "./db";
async function migrate() {
  const base = new URL(url);
  if (
    base.origin !== url ||
    !(
      base.protocol === "https:" ||
      ["localhost", "127.0.0.1"].includes(base.hostname)
    )
  )
    throw Error("PUBLIC_URL must be an HTTPS origin or localhost");
  const { runMigrations } = await getMigrations(auth().options);
  await runMigrations();
  await pool.end();
}
migrate().catch(() => {
  console.error("Check PUBLIC_URL and database configuration");
  process.exit(1);
});
