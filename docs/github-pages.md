# Publish a fork

1. Fork to your personal GitHub account. Enable Actions in your copy. Set Settings → Pages → Source to GitHub Actions. Use an account and plan that support Pages for that repository.
2. Open Actions → Pages → Run workflow on the default branch. Read the URL in the deployment summary. Use that actual site URL in your repository's About field and replace the example project links in README and docs/pt-BR.md. You can also use a custom domain.
3. Only `showcase/dist` is uploaded. Both builds serve the contents of `public/`. Keep private files and issuer credentials outside that directory. Repository links come from GITHUB_REPOSITORY. Vite generates relative routes, assets and icons. Demo QR links use the current page URL. No database, certificates, issuer secrets or customer files are needed. Pull requests validate without deploying.
4. Visit the site, reload demo/ directly and try demo/?view=share. Inspect the QR and check that the installation guide, source and AI blueprint point to your own fork. A different path gets a separate sample ledger. Keep this showcase separate from your private production origin.

For a local preview use Node 24, pnpm 11.25.0, `pnpm install --frozen-lockfile`, `pnpm pages` and `pnpm exec vite preview showcase --port 4173`. Set GITHUB_REPOSITORY to your own owner/repo before building if you want the source links. For live editing use `pnpm demo`. [Pages workflow reference](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
