// Copyright 2026 JaoVitorzds
// SPDX-License-Identifier: Apache-2.0
import ts from "typescript-eslint";
export default ts.config(
  { ignores: ["**/dist/**"] },
  ...ts.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
);
