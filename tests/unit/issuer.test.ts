// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { it, expect, vi } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { cafe } from "../../src/domain";
import {
  AppleWalletProvider,
  GoogleWalletProvider,
  type Pass,
} from "../../server/providers";
import { JWT } from "google-auth-library";
it("builds a signed store card with disposable local certificates and simulates Google API responses", async () => {
  const org = randomBytes(24).toString("hex"),
    root = mkdtempSync(join(tmpdir(), "op-test-")),
    dir = join(root, org);
  mkdirSync(dir);
  vi.stubEnv("SECRETS_DIR", root);
  vi.stubEnv("APP_SECRET", randomBytes(32).toString("hex"));
  const openssl = (args: string) =>
    execFileSync(
      process.platform === "win32"
        ? "C:/Program Files/Git/usr/bin/openssl.exe"
        : "openssl",
      args.split(" "),
      { cwd: dir, stdio: "pipe" },
    );
  openssl(
    "req -x509 -newkey rsa:2048 -nodes -keyout ca.key -out wwdr.pem -subj /CN=Test -days 1",
  );
  openssl(
    "req -newkey rsa:2048 -nodes -keyout key.pem -out test.csr -subj /CN=pass.org.example.test/OU=TESTTEAM01",
  );
  openssl(
    "x509 -req -in test.csr -CA wwdr.pem -CAkey ca.key -CAcreateserial -out signer.pem -days 1",
  );
  writeFileSync(
    join(dir, "apple.json"),
    JSON.stringify({
      passTypeIdentifier: "pass.org.example.test",
      teamIdentifier: "TESTTEAM01",
    }),
  );
  const p: Pass = {
    id: "serial",
    org,
    live: cafe,
    program: "coffee",
    balance: 7,
    language: "pt",
    code: "example",
    qr: "opaque",
    stores: [
      { name: "Sample", address: "", zone: "UTC", latitude: 10, longitude: 20 },
    ],
    active: true,
    revision: 7,
  };
  const signed = await new AppleWalletProvider().issue(p);
  expect(signed.subarray(0, 2).toString()).toBe("PK");
  expect(signed.toString("latin1")).toContain("signature");
  expect(signed.toString("latin1")).toContain("pass.json");
  writeFileSync(
    join(dir, "google.json"),
    JSON.stringify({
      issuer: "123",
      client_email: "test@example.org",
      logo: "https://example.org/logo.png",
      private_key: readFileSync(join(dir, "key.pem"), "utf8"),
    }),
  );
  const request = vi
    .spyOn(JWT.prototype, "request")
    .mockImplementation(async () => ({}) as never);
  const provider = new GoogleWalletProvider();
  expect(await provider.issue(p)).toMatch(
    /^https:\/\/pay.google.com\/gp\/v\/save\//,
  );
  request.mockRejectedValueOnce({ response: { status: 409 } });
  await provider.sync(p);
  expect(request).toHaveBeenCalledTimes(5);
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
}, 20000);
