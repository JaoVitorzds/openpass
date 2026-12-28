# Verification log

- [x] Separate the static React showcase and Next.js application. Use the same Studio, QR rendering, register, domain rules and nearby text calculation.
- [x] Publish a preview, inspect the live site and verify checkout, drafts, local persistence, two sessions and QR destinations. Static tests run in desktop and mobile Chromium. The tour, preferences and language controls are covered in tests/browser/demo.spec.ts.
- [x] Run the full application with two independent PostgreSQL 17 clusters, distinct local URLs and setup codes. Verify enrollment, private recovery, live balance changes, manual lookup, QR decoding, role and organization checks, replay and concurrent redemption. See tests/browser/hosted.spec.ts.
- [x] Use GitHub Actions for a clean Docker Compose boot, schema setup, service restart, enrollment, ledger and pg_dump/pg_restore verification. [Successful run](https://github.com/JaoVitorzds/openpass/actions/runs/52319842869). Local Docker Desktop could not start WSL.
- [x] Compile, lint and exercise simulated issuer responses. A disposable test chain verifies package generation. It is not an Apple-issued certificate.
- [x] Compare actual screenshots at [1440×900](docs/studio.png), [1280×800](docs/studio-small.png), [390×844](docs/before.png) and [360×800](docs/small.png). Correct wordmark wrapping, compact card balance alignment and footer spacing. Review [settings](docs/settings.png), [members](docs/members.png), [shop QR](docs/shop.png) and [register](docs/register.png).
- [ ] Physical device checks for camera, NFC writing, Apple and Google consent, provider acceptance, APNs, proximity, live SMTP and webhook delivery. No personal accounts or production secrets are bundled.
- [x] Built with a fictional fork slug and served the artifact through Playwright routing at /roasters/. Confirmed source, icon, direct reload and shop QR URLs on desktop and mobile.
