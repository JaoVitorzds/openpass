# OpenPass

An open-source reference for building your own loyalty card system, from enrollment to checkout.

[Try the demo](https://jaovitorzds.github.io/openpass/demo/) · [Take the guided tour](https://jaovitorzds.github.io/openpass/demo/?tour=1) · [Build your own](#build-your-own-system) · [Installation guide](#installation) · [Português do Brasil](docs/pt-BR.md)

![Card Studio in the live preview](docs/screenshots/studio.png)

**Portfolio project.** Explore the working example and use it to design a system you own. You are responsible for your version, hosting, security, maintenance and updates. This repository comes with no commitment to future releases, fixes or support.

## Build your own system

1. **Define the experience.** Pick a business, a reward, a goal, an expiry policy and the languages you need. For a bakery, try six purchases for a pastry. Start with a web card. No issuer account is required.
2. **Choose a starting point.** To build independently, give your developer or AI the [product blueprint](docs/blueprint.md). To adapt this implementation, work on a separate fork or a copy in your own repository. When redistributing, follow the [license](LICENSE) and preserve applicable notices. Your changes belong in your own repository.
3. **Trace a purchase.** Read [the rules](src/domain.ts), [Card Studio](src/Studio.tsx), [enrollment and team access](server/service.ts), [the ledger](server/business.ts) and [delivery worker](server/worker.ts). The static demo has its own [browser storage](src/io.ts). Use the [tests](tests) to define behavior for your own version.
4. **Replace the sample.** Create original artwork and copy. Set your own program, links, terms, branch coordinates and reward. Keep real records and secrets out of version control.
5. **Install and verify your version.** Follow the [installation guide](#installation) if you keep the example setup. Test with fictional customers in two browsers. Confirm one purchase, one redemption and one restore before adding optional integrations.

### Prompt for your AI assistant

> Read the OpenPass blueprint and the example files linked above. Ask me about my business, branding, hosting and rewards. Build my own implementation in a new repository. Start with a web card, public shop QR, private member code and staff checkout. Use my own database, domain and secrets. Test simultaneous redemptions, role permissions and recovery. Explain the setup, backups and maintenance I will own. When redistributing adapted code, follow Apache-2.0 and the applicable third-party licenses. Never publish credentials or real customer data.

Give the assistant the [blueprint](docs/blueprint.md) and repository link, or attach the relevant files if it cannot read GitHub. Keep your credentials on your server.

## Try it in one minute

1. Choose 🇺🇸 EN or 🇧🇷 PT. On the first visit the tour points to the controls. Skip it or replay it with **Tutorial**.
2. Change Morning Club's color in Card Studio. Try Google Wallet and Apple Wallet to compare layouts. These switches preview a design. Changes stay in a draft until **Apply to demo** or **Publish**.
3. Click **Try the checkout**. Lia Costa has seven of eight stamps. Click **Add stamp**, then **Redeem coffee** and **Confirm**.
4. Open **View activity**, then **Members → Lia Costa**. Her balance is now zero. Try another customer or **Reset demo**.
5. Explore [Shop QR & NFC](https://jaovitorzds.github.io/openpass/demo/?view=share), [Scanner](https://jaovitorzds.github.io/openpass/demo/?view=scan) and [Settings → Wallets](https://jaovitorzds.github.io/openpass/demo/?view=settings). Move the example balance to see how nearby text changes.

<img src="docs/screenshots/before.png" width="30%" alt="Seven stamps"> <img src="docs/screenshots/earned.png" width="30%" alt="Coffee unlocked"> <img src="docs/screenshots/redeemed.png" width="28%" alt="Receipt and zero stamps">

## What do I scan?

| Where | Who uses it | What happens |
| --- | --- | --- |
| [Shop poster](docs/screenshots/shop.png) | Any visitor | A phone camera reads the public enrollment link. Everyone can use the same poster. |
| Blank NFC tag | Any visitor | Write that same link as a URL record. Tapping the tag opens enrollment. |
| [Personal card](https://jaovitorzds.github.io/openpass/demo/?view=card) | Signed-in cashier | Scan the member QR or type the code underneath. Review the customer before crediting or redeeming. |

In **Shop QR & NFC**, print the poster or export SVG/PNG. On supported Android browsers, use **Write blank tag** over HTTPS and hold a blank writable NDEF tag to the phone. Otherwise copy the link into an NFC writing app and choose URL. Verify with a second phone. Never encode a recovery code or a customer's information. NFC here opens a link. Contactless wallet readers, payment terminals and tap-to-redeem are outside this implementation.

## Where is Add to Apple Wallet?

On a **configured self-hosted shop**, open the shop link on an iPhone, accept the program terms and tap **Open web card**. Below the individual card, tap the official **Add to Apple Wallet** badge and confirm in iOS. Find the store card alongside your other passes. On Android use **Add to Google Wallet** and complete Google's confirmation. The public Pages demo cannot sign passes. The Studio's wallet tabs do not install anything.

Without issuer credentials, bookmark your private web card. In Safari use Share → Add to Home Screen. Save the private recovery code separately. On another device open the same shop link and select **Already a member?**. OpenPass recognizes a session or a valid recovery code. A first name alone cannot recover an account.

**Nearby suggestions.** Enter the branch coordinates, time zone and address in setup. Apple passes include locations and text derived from the balance, such as “1 stamp to earn Free coffee”. The update service signals registered devices after changes. Google receives merchant locations and current progress. Devices and providers control visibility, timing and permissions. No guaranteed radius or arrival alert. Proximity never records a visit. See [Apple setup](docs/apple-wallet.md) and [Google setup](docs/google-wallet.md).

## Installation

These steps apply to your own version when it retains the included setup script. Install Node.js 24 and Docker with Compose v2, including Docker Desktop on Windows or macOS. Start Docker and open a terminal in your project folder.

```sh
node setup.mjs
```

Open [localhost:3000](http://localhost:3000). Keep the setup code printed in your terminal private. Choose the owner, brand, logo, currency, branch, time zone and first reward. In Card Studio check the design, terms and rules, publish and open **Shop QR & NFC**. Use an HTTPS domain you control before sharing with other phones. Set it in `.env` as `PUBLIC_URL`, then run `docker compose up -d`. The shop QR always uses this address.

Run `docker compose stop` to pause and `docker compose up -d` to resume. Keep the same folder, volumes, `.env` and `secrets/`. Read [self-hosting, backups and restore](docs/self-hosting.md) before use with real customers. The server demo is at `/demo/`. OpenPass never requires you to fork or use the public demo.

[How to publish a separate demo](docs/github-pages.md) · [Reference deployment and backup procedures](docs/self-hosting.md)

## Project map

| Directory | Purpose |
| --- | --- |
| [showcase](showcase/) | Landing page and interactive demo for GitHub Pages |
| [src](src/) | Shared interface, loyalty rules and browser storage |
| [app](app/) · [server](server/) | Self-hosted pages, API, authentication and delivery worker |
| [prisma](prisma/) | PostgreSQL migrations |
| [public](public/) | Public icons and license notices shared by both builds |
| [tests](tests/) · [docs](docs/) | Automated checks, setup guides and screenshots |

## Engineering decisions

```mermaid
flowchart LR
  A[Cashier confirms] --> B[Lock membership and check revision]
  B --> C[PostgreSQL transaction]
  C --> D[Balance and append-only ledger]
  C --> E[Pending deliveries]
  D --> F[Private web card]
  E --> G[Redis and BullMQ]
  G --> H[APNs or Google Wallet]
  G --> I[Signed webhook]
  H --> J[Provider controlled display]
```

- [Concurrent redemption](tests/browser/hosted.spec.ts) uses a row lock, membership revision and unique request ID. A full stamp card blocks another credit. Redemption consumes the reward and restores zero in one transaction.
- [Delivery](server/worker.ts) runs after commit. Failure keeps the purchase. Retrying delivery reads the latest card and never runs checkout. [Wallet contracts](tests/unit/issuer.test.ts) use temporary test certificates and a simulated Google API.
- [Browser demo tests](tests/browser/demo.spec.ts) check session isolation, QR decoding, navigation, settings and the guided tour. Pages uses origin and path scoped local storage for 24 hours. Devices do not synchronize. Server demos expire after two hours or 500 actions. No production provider calls run in either demo.
- The application uses Next.js, strict TypeScript, React, PostgreSQL, Prisma SQL migrations, parameterized pg queries, Better Auth, Zod and a standalone Vite showcase. Local Inter, Lucide and responsive CSS keep the same components in both builds.

### API example

With an authenticated staff session, run this in the browser on your own shop domain. Lookup reads a card without changing it.

```js
const state = await fetch('/api/v1/lookup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ code: 'YOUR_MEMBER_CODE' })
}).then(response => response.json())
console.log(state.member.balance)
```

[OpenAPI](docs/openapi.yaml) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Roadmap](ROADMAP.md) · [Test evidence](TASKS.md) · [Licenses](docs/licenses.md)

## License

SPDX-License-Identifier: Apache-2.0

Copyright 2026 JaoVitorzds. The original OpenPass software is licensed under the [Apache License, Version 2.0](LICENSE). You can use, modify, host and sell your version, including as a closed-source product. No visible author credit, promotional link or source publication is required by this license.

When distributing the work or a derivative, include the license, clearly identify modified files, preserve applicable source notices and reproduce applicable [NOTICE](NOTICE) attribution as described in section 4. Documentation or a bundled notice file can carry these notices. See [third-party licenses](docs/licenses.md).

Section 3 grants rights under certain contributor patent claims and provides for termination of that patent grant for specified litigation. It does not clear third-party patent rights. Section 6 grants no general trademark rights. Use your own branding. The project is provided as is, without promises of support or updates.
