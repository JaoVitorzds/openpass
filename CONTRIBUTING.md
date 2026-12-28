# Contributing

Use your own fork or local clone. The original is maintained by its owner. Suggestions can be submitted as issues or pull requests for review. No contributor needs write access to the upstream repository.

Use Node 24 with pnpm 11.25.0. Run `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` and `pnpm pages`. With `pnpm exec vite preview showcase --port 4173` running, install Chromium with `pnpm exec playwright install chromium` and run `pnpm exec playwright test demo`. Windows uses Chrome. CAPTURE=1 writes new screenshots. Inspect before committing.

Use synthetic data. For hosted integration tests see .github/workflows/ci.yml. TEST_HOST=1 is for disposable instances only. In dual mode the local ports are 3191 and 3192, with SETUP_CODE and SECOND_CODE generated locally. In TEST_SINGLE=1 the test uses localhost:3000. An empty setup will be initialized. Never run the suite against a live installation.

Keep UI changes bilingual. Include keyboard, mobile and failure-state checks. Explain any migration and rollback implications. Contributions are under AGPL-3.0-only. See [community guidelines](CODE_OF_CONDUCT.md).
