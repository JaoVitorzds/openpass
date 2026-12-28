// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import { defineConfig } from "vite";
import { resolve } from "node:path";
export default defineConfig({
  base: "./",
  publicDir: resolve("public"),
  define: {
    "import.meta.env.SOURCE": JSON.stringify(
      process.env.GITHUB_REPOSITORY
        ? "https://github.com/" + process.env.GITHUB_REPOSITORY
        : "",
    ),
  },
  build: {
    rollupOptions: {
      input: {
        home: resolve("showcase/index.html"),
        demo: resolve("showcase/demo/index.html"),
      },
    },
  },
});
