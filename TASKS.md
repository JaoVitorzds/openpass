# Verification

[Application checks](https://github.com/JaoVitorzds/openpass/actions/workflows/ci.yml) · [Pages deployment](https://github.com/JaoVitorzds/openpass/actions/workflows/pages.yml) · [Run the checks locally](CONTRIBUTING.md)

## Automated coverage

| Area | What the checks exercise |
| --- | --- |
| [Loyalty rules](tests/unit/program.test.ts) | Credits, redemptions and balance limits |
| [Browser demo](tests/browser/demo.spec.ts) | First visit, language, preview, drafts, checkout, QR decoding, settings and session isolation |
| [Independent deployment](tests/browser/fork.spec.ts) | Nested site paths, icons, preview, poster printing and shop links |
| [Hosted app](tests/browser/hosted.spec.ts) | Enrollment, private recovery, roles, QR lookup, concurrent redemption and replay. CI uses one disposable installation. Local dual mode also checks isolation between two installations. |
| [Docker Compose](.github/workflows/ci.yml) | Clean setup, restarts, PostgreSQL backup and restore with a synthetic ledger |
| [Wallet adapters](tests/unit/issuer.test.ts) | Signing with disposable certificates and simulated Google responses. [Progress tests](tests/unit/wallet.test.ts) cover nearby text and simulated retries. |

## Visual checks

- Card Studio at [1440 × 900](docs/screenshots/studio.png) and [1280 × 800](docs/screenshots/studio-small.png), plus the [Portuguese preview](docs/screenshots/studio-pt.png).
- Checkout at [390 × 844](docs/screenshots/before.png) and [360 × 800](docs/screenshots/small.png). Follow the [eighth stamp](docs/screenshots/earned.png) and [receipt](docs/screenshots/redeemed.png).
- [Members](docs/screenshots/members.png) · [Shop QR](docs/screenshots/shop.png) · [Scanner](docs/screenshots/register.png) · [Checkout](docs/screenshots/checkout.png) · [Settings](docs/screenshots/settings.png)

## Before a real deployment

Check camera permissions and NFC tags on physical devices. Verify consent, enrollment, updates, nearby suggestions and renewal with your own [Apple](docs/apple-wallet.md) and [Google](docs/google-wallet.md) issuer accounts. Test live email and webhook delivery on your infrastructure.
