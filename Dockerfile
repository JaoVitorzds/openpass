# Copyright 2026 JaoVitorzds
# SPDX-License-Identifier: Apache-2.0
FROM node:24-bookworm-slim
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/* && npm install -g pnpm@11.25.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY prisma ./prisma
RUN pnpm install --frozen-lockfile
COPY app ./app
COPY server ./server
COPY src ./src
COPY public ./public
COPY tsconfig.json next.config.mjs LICENSE NOTICE ./
RUN pnpm build && chown -R node:node .next
ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["node","node_modules/next/dist/bin/next","start","-H","0.0.0.0"]
