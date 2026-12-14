# syntax=docker/dockerfile:1.7
# Web app image. Build context is the REPO ROOT (the workspace packages live outside web/):
#   docker build -f web/Dockerfile -t ember-web .
# NEXT_PUBLIC_* values are inlined at build time, so they are build arguments (ADR 0013).
# See docs/decisions/0016-docker-images.md.

FROM node:22-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable
WORKDIR /repo

FROM base AS deps
# Manifests only, so the install layer is reused until a dependency changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY web/package.json web/
COPY packages/api/package.json packages/api/
COPY packages/live/package.json packages/live/
COPY packages/ui/package.json packages/ui/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter "@ember/web..."

FROM deps AS build
COPY tsconfig.base.json eslint.architecture.mjs eslint.architecture.d.mts ./
COPY web ./web
COPY packages ./packages
ARG NEXT_PUBLIC_API_MODE=mock
ARG NEXT_PUBLIC_API_URL=
ENV NEXT_PUBLIC_API_MODE=$NEXT_PUBLIC_API_MODE \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_TELEMETRY_DISABLED=1 \
    EMBER_STANDALONE=1
RUN pnpm --filter @ember/web build

FROM node:22-slim AS runtime
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
WORKDIR /app
COPY --from=build --chown=node:node /repo/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/web/.next/static ./web/.next/static
COPY --from=build --chown=node:node /repo/web/public ./web/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --start-period=15s --retries=5 \
    CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "web/server.js"]
