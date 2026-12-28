# Run your own OpenPass

[Português](pt-BR.md) · [Apple](apple-wallet.md) · [Google](google-wallet.md)

## First boot

Use Linux with Docker Engine and Compose v2, macOS with Docker Desktop or Windows with Docker Desktop and a working Linux container backend. Install Node 24. Check `docker version`, `docker compose version` and `node -v` in Terminal or PowerShell. Start from your own project folder. This guide assumes you retained the example setup script. No pnpm or private registry login is required on the host.

1. In the project folder run `node setup.mjs`. It generates .env only if missing, creates a private secrets folder, builds the app, migrates PostgreSQL and starts web, worker, Redis and the database. Initial builds require access to public Docker and npm registries. Database ports stay internal.
2. Visit http://localhost:3000, enter the local one-time code and choose a unique password of at least 12 characters. The code cannot bootstrap a second owner after installation. Keep the terminal private. For a custom port or origin run `node setup.mjs --prepare` first, edit HTTP_PORT and PUBLIC_URL together in .env, then run setup normally. Never paste secrets into chat.
3. Choose store and branch details. The owner can create separate organizations under Settings → Management. Owners manage issuers and invitations. Admins can invite managers and cashiers. Managers edit, publish and adjust balances. Cashiers can look up a member and confirm purchases or redemptions. Give each employee a separate account via a private single-use invitation, valid for 24 hours.
4. Open Card Studio. Upload your logo or strip, pick a color, set the name and edit Content for terms, link and reward. The contrast control automatically selects dark or light text. Stamps increment once. Points use integer hundredths of currency, round down and cap at the goal. Visits and membership count attendance. The optional tier appears at the goal. The initial bonus applies on the first credit. Inactivity expiration is processed by the worker. Avoid currencies with a different minor-unit scale for points. Create a new program to change modes or goals when members have balances.
5. Publish. Verify the address on the poster before printing. Always preserve this domain and program ID. Use a second browser to join and keep its recovery code private. Scan that member's QR from the cashier account. The web card polls while open. Check activity, award a stamp and test redemption. The production database starts empty. The isolated sample at /demo/ seeds only the current session.

## HTTPS and phones

Point your DNS A or AAAA records to your own host. Only publish a working IP version. Run a reverse proxy on the host. Example Caddyfile, replacing the reserved example domain with your own.

```
rewards.example.org {
  reverse_proxy 127.0.0.1:3000 {
    header_up X-Real-IP {remote_host}
  }
}
```

Allow HTTPS and the port required for certificate issuance. Set PUBLIC_URL=https://rewards.example.org with no trailing slash. Enable TRUST_PROXY=1 only if this proxy overwrites X-Real-IP and clients cannot bypass it. Run `docker compose up -d --force-recreate web worker`. Confirm /health and try a phone off your Wi-Fi. A localhost URL is local to each device. Do not log private cookies, request bodies or wallet tokens. Rate-limit public routes at the proxy. Keep custom content, terms, consent and data retention appropriate for your jurisdiction.

Optional SMTP uses SMTP_URL and MAIL_FROM for staff recovery. Prefer authenticated TLS. Restart web after changes. Staff reset links are emailed, while membership recovery uses the private code. Mount each issuer in the directory displayed under Settings → Management → Wallets & webhooks. Files must be readable inside the container by UID 1000. Keep restrictive permissions. Native cards need HTTPS and outbound provider access. Software is free. Infrastructure, domains, SMTP, Apple membership and hardware can cost money.

## Backup and restore

Stop writes for a consistent snapshot. Use the same project name and folder across ordinary restarts. Uploaded images are inside PostgreSQL. The outbox is durable there. Redis holds delivery scheduling. Restoring an old queue can duplicate external delivery, so start with a fresh queue on a new machine.

```sh
docker compose stop worker web
docker compose exec -T db pg_dump -U openpass -Fc -f /tmp/openpass.dump openpass
docker compose cp db:/tmp/openpass.dump ./openpass.dump
docker compose up -d
```

Store the dump, .env, issuer secrets and source revision together in an encrypted offline backup. Never commit them. To restore on a new machine with empty volumes, recover the same source revision, .env and secrets first. Put the dump in the project folder.

```sh
docker compose up -d --wait db
docker compose cp ./openpass.dump db:/tmp/openpass.dump
docker compose exec -T db pg_restore --exit-on-error --no-owner -U openpass -d openpass /tmp/openpass.dump
node setup.mjs
```

Confirm counts, a private card and staff sign-in before switching DNS. Do not restore over a populated database. Test with outbound delivery disabled in an isolated environment. Before updates, back up, record the Git revision, review your own changes, select a tested revision and run setup. For rollback restore the old code and matching backup in fresh volumes, reconcile newer activity, then switch traffic. Avoid `docker compose down -v` on live data.

## Operations

Use `docker compose ps` and `docker compose logs --tail 80 web worker migrate`. Treat logs as private. A failed provider request leaves the credit intact. After correcting credentials, managers can look up the card and retry synchronization. Signed webhooks use a private webhook.json containing an HTTPS endpoint and a random secret of at least 32 characters. Verify the hexadecimal HMAC-SHA256 over the exact OpenPass-Time header, a dot and the raw request body against OpenPass-Signature. Reject stale requests and deduplicate the event ID. Send a success response only after durably accepting the event. The installation operator controls endpoint configuration through mounted files.

The CSV import expects one name per row, without a header, for members with prior consent. It creates staff-searchable records. Imported names alone do not authorize web recovery. Use the enrollment link for web cards. Export contains customer information. Keep it private. Anonymizing removes the current name and rotates private access. Ledger reasons are immutable, so never put personal details in them.
