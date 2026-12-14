# 0016. Docker images for the full stack

- Status: accepted
- Date: 2026-12-14

## Context

QA and the team need the whole product running with one command, and deployment (target still being decided) will
want container images. The backend is one Python codebase with several processes (API, realtime, worker, scheduler,
migrations). The web app is a Next.js app that depends on workspace packages outside `web/`.

## Decision

- One backend image (`backend/Dockerfile`) serves every backend process; the container command picks the process.
  It is built in two stages: dependencies and the package are installed non-editable with `uv sync --frozen --no-dev`
  into `/opt/venv`, then copied into a slim runtime image with the config, migrations and scripts the app reads from
  its working directory.
- The web image (`web/Dockerfile`) is built from the repo root so the workspace packages are available. It uses
  Next's standalone output, switched on by `EMBER_STANDALONE=1` in `web/next.config.mjs`, so Vercel and local builds
  are unchanged.
- `NEXT_PUBLIC_API_MODE` and `NEXT_PUBLIC_API_URL` are build arguments, because Next inlines them at build time
  (ADR 0013). The default is mock data.
- `infra/docker-compose.yml` gains the application services under the `app` profile, so `uv run poe dev` still
  starts only Postgres and Redis. `migrate` runs first and the others wait for it.
- Containers run as non-root users. No secrets or `.env` files are copied into images; settings arrive as environment
  variables.

## Consequences

One command starts a full environment for QA. Image builds add a few minutes to a cold start; dependency layers are
cached. The images have not yet been built in CI, so the first build on a machine with Docker should be treated as
the acceptance test, and a CI job that builds both images is a sensible follow-up. The scheduler has no jobs yet, so it
has no compose service.

## Alternatives considered

- One image per backend process: more images to build and version for no runtime difference.
- Running `next dev` in a container: slow and not representative of production.
- Putting app services in the default compose set: would slow down and change the existing `poe dev` workflow.
