# OpenPass

Create loyalty cards for your shop and run the checkout from a browser.

![Card Studio in the live preview](docs/studio.png)

[Try the demo](https://jaovitorzds.github.io/openpass/demo/) · [Take the guided tour](https://jaovitorzds.github.io/openpass/demo/?tour=1) · [Self-host](#installation) · [Fork](https://github.com/JaoVitorzds/openpass/fork) · [Português do Brasil](docs/pt-BR.md)

**Public preview.** No account or download needed to try it. The self-hosted application runs on your own server. Web cards need no developer account. Native wallets require your issuer credentials and a device test before rollout. No payments, central customer database or OpenPass subscription.

## Try it in one minute

1. Choose 🇺🇸 EN or 🇧🇷 PT. On the first visit the tour points to the controls. Skip it or replay it with **Tutorial**.
2. Change Morning Club's color in Card Studio. Try Google Wallet and Apple Wallet to compare layouts. These switches preview a design. Changes stay in a draft until **Apply to demo** or **Publish**.
3. Click **Try the checkout**. Lia Costa has seven of eight stamps. Click **Add stamp**, then **Redeem coffee** and **Confirm**.
4. Open **View activity**, then **Members → Lia Costa**. Her balance is now zero. Try another customer or **Reset demo**.
5. Explore [Shop QR & NFC](https://jaovitorzds.github.io/openpass/demo/?view=share), [Scanner](https://jaovitorzds.github.io/openpass/demo/?view=scan) and [Settings → Wallets](https://jaovitorzds.github.io/openpass/demo/?view=settings). Move the example balance to see how nearby text changes.

<img src="docs/before.png" width="30%" alt="Seven stamps"> <img src="docs/earned.png" width="30%" alt="Coffee unlocked"> <img src="docs/redeemed.png" width="28%" alt="Receipt and zero stamps">

## What do I scan?

| Where | Who uses it | What happens |
| --- | --- | --- |
| [Shop poster](docs/shop.png) | Any visitor | A phone camera reads the public enrollment link. Everyone can use the same poster. |
| Blank NFC tag | Any visitor | Write that same link as a URL record. Tapping the tag opens enrollment. |
| [Personal card](https://jaovitorzds.github.io/openpass/demo/?view=card) | Signed-in cashier | Scan the member QR or type the code underneath. Review the customer before crediting or redeeming. |

In **Shop QR & NFC**, print the poster or export SVG/PNG. On supported Android browsers, use **Write blank tag** over HTTPS and hold a blank writable NDEF tag to the phone. Otherwise copy the link into an NFC writing app and choose URL. Verify with a second phone. Never encode a recovery code or a customer's information. NFC here opens a link. Contactless wallet readers, payment terminals and tap-to-redeem are outside this implementation.

## Where is Add to Apple Wallet?

On a **configured self-hosted shop**, open the shop link on an iPhone, accept the program terms and tap **Open web card**. Below the individual card, tap the official **Add to Apple Wallet** badge and confirm in iOS. Find the store card alongside your other passes. On Android use **Add to Google Wallet** and complete Google's confirmation. The public Pages demo cannot sign passes. The Studio's wallet tabs do not install anything.

Without issuer credentials, bookmark your private web card. In Safari use Share → Add to Home Screen. Save the private recovery code separately. On another device open the same shop link and select **Already a member?**. OpenPass recognizes a session or a valid recovery code. A first name alone cannot recover an account.

**Nearby suggestions.** Enter the branch coordinates, time zone and address in setup. Apple passes include locations and text derived from the balance, such as “1 stamp to earn Free coffee”. The update service signals registered devices after changes. Google receives merchant locations and current progress. Devices and providers control visibility, timing and permissions. No guaranteed radius or arrival alert. Proximity never records a visit. See [Apple setup](docs/apple-wallet.md) and [Google setup](docs/google-wallet.md).

## Installation

Install Node.js 24 and Docker with Compose v2, including Docker Desktop on Windows or macOS. Start Docker. Download and extract the [ZIP](https://github.com/JaoVitorzds/openpass/archive/HEAD.zip) and run `node setup.mjs` inside the project, or use Git.

```sh
git clone https://github.com/JaoVitorzds/openpass.git
cd openpass
node setup.mjs
```

Open [localhost:3000](http://localhost:3000). Keep the setup code printed in your terminal private. Choose the owner, brand, logo, currency, branch, time zone and first reward. In Card Studio check the design, terms and rules, publish and open **Shop QR & NFC**. Use an HTTPS domain you control before sharing with other phones. Set it in `.env` as `PUBLIC_URL`, then run `docker compose up -d`. The shop QR always uses this address.

Run `docker compose stop` to pause and `docker compose up -d` to resume. Keep the same folder, volumes, `.env` and `secrets/`. Read [self-hosting, backups and restore](docs/self-hosting.md) before use with real customers. The server demo is at `/demo/`. OpenPass never requires you to fork or use the public demo.

## Build your own version

- **Use it unchanged** on your own infrastructure. Change the visual identity in Card Studio.
- **Fork or clone** to change your copy. A fork does not give you write access to the original repository. A pull request is a proposal that the maintainer can accept or decline.
- **Start from scratch** with the [independent bilingual blueprint](docs/blueprint.md). Share it with an AI assistant or your developers. The specification is available under CC0-1.0. The application code is AGPL-3.0-only.
- **Publish your own demo** with [Pages instructions](docs/github-pages.md). Click Star on GitHub if you want to find the project again.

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

SPDX-License-Identifier: AGPL-3.0-only. Read the [complete license](LICENSE). When you modify OpenPass and make it available over a network, prominently offer all remote users the corresponding source for that running version free of charge. Keep notices, build instructions and modifications available. Keep deployment secrets outside the source tree.
