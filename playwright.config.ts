// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/browser",
  timeout: 45000,
  workers: 1,
  use: {
    baseURL: process.env.SITE || "http://localhost:4173/",
    channel: process.platform === "win32" ? "chrome" : undefined,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
});
