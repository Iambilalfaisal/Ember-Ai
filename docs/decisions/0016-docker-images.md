# 0016. Docker image for the web app

- Status: accepted
- Date: 2026-12-14 (updated 2026-12-15 after the backend moved to its own repository)

## Context

QA needs the web app running with one command, and deployment will want a container image. The web app is a Next.js
app that depends on workspace packages outside `web/`. The backend now has its own repository and its own image.

## Decision

- The web image (`web/Dockerfile`) is built from the repository root so the workspace packages are available. It uses
  Next's standalone output, switched on by `EMBER_STANDALONE=1` in `web/next.config.mjs`, so Vercel and local builds
  are unchanged.
- `NEXT_PUBLIC_API_MODE` and `NEXT_PUBLIC_API_URL` are build arguments, because Next inlines them at build time
  (ADR 0013). The default is mock data.
- `docker-compose.yml` at the repository root runs the web image. The backend's compose file lives in its repository.
- The container runs as the non-root `node` user and contains no secrets.

## Consequences

QA can run the UI with one command. The image has not yet been built in CI, so the first build on a machine with Docker
is the acceptance test; a CI job that builds it is a sensible follow-up.

## Alternatives considered

- Running `next dev` in a container: slow and not representative of production.
