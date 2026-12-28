// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import fs from "node:fs";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const fresh = !fs.existsSync(".env");
fs.mkdirSync("secrets", { recursive: true, mode: 0o700 });
const port = Number(process.env.HTTP_PORT || 3000);
if (fresh) {
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw Error("Invalid HTTP_PORT");
  const origin = process.env.PUBLIC_URL || "http://localhost:" + port;
  const u = new URL(origin);
  if (
    u.origin !== origin ||
    !(u.protocol === "https:" || u.hostname === "localhost")
  )
    throw Error("Use an HTTPS origin or localhost");
  const env = fs
    .readFileSync(".env.example", "utf8")
    .replace("http://localhost:3000", origin)
    .replace("HTTP_PORT=3000", "HTTP_PORT=" + port)
    .replace(
      /^(APP_SECRET|POSTGRES_PASSWORD|SETUP_CODE)=\r?$/gm,
      (_, k) =>
        k + "=" + randomBytes(k === "SETUP_CODE" ? 16 : 32).toString("hex"),
    );
  fs.writeFileSync(".env", env, { mode: 0o600, flag: "wx" });
}
if (!process.argv.includes("--prepare")) {
  const result = spawnSync(
    "docker",
    ["compose", "up", "-d", "--build", "--wait", "--wait-timeout", "240"],
    { stdio: "inherit" },
  );
  if (result.status !== 0) process.exit(1);
}
if (!process.env.CI) {
  const config = fs.readFileSync(".env", "utf8");
  console.log("Open", config.match(/^PUBLIC_URL=(.+)$/m)?.[1]);
  console.log(
    "First setup only. Keep this code private.",
    config.match(/^SETUP_CODE=(.+)$/m)?.[1],
  );
}
