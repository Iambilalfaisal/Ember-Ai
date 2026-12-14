# infra

Local development and deployment infrastructure.

`docker-compose.yml` starts Postgres (pgvector, host port 5433) and Redis (host port 6379). Start and stop them from
`backend/` with `uv run poe dev` and `uv run poe down`.

## Running the whole app in Docker (QA)

The same file also defines the application services under the `app` profile, so they never start with `poe dev`.
From the repo root:

```
cp .env.example .env     # once; add EMBER_AI__OPENAI_API_KEY and, for local tokens, EMBER_AUTH__DEV_SIGNING_KEY
docker compose -f infra/docker-compose.yml --profile app up --build
docker compose -f infra/docker-compose.yml --profile app down        # stop (add -v to wipe the database)
```

| Service    | What it runs                                   | Port |
| ---------- | ---------------------------------------------- | ---- |
| `migrate`  | `alembic upgrade head`, then exits             | none |
| `api`      | FastAPI HTTP API                               | 8000 |
| `realtime` | live-call WebSocket service                    | 8001 |
| `worker`   | taskiq background worker                       | none |
| `web`      | Next.js app (mock data unless built as `live`) | 3000 |
| `postgres` | PostgreSQL 16 + pgvector                       | 5433 |
| `redis`    | Redis 7                                        | 6379 |

`api`, `realtime`, `worker` and `migrate` use one image built from `backend/Dockerfile`; only the command differs.
`web` is built from `web/Dockerfile` with the repo root as context. Inside the compose network the database and Redis
are reached as `postgres` and `redis`, so the URLs in `.env` (which use `localhost`) are overridden for the containers.
`NEXT_PUBLIC_API_MODE` and `NEXT_PUBLIC_API_URL` are baked into the web image at build time:
`NEXT_PUBLIC_API_MODE=live NEXT_PUBLIC_API_URL=http://localhost:8000 docker compose ... up --build`.

Images run as non-root users and contain no secrets; `.env` is never copied into them. Rationale:
[ADR 0016](../docs/decisions/0016-docker-images.md).

AI traces go to Langfuse Cloud during local development (fake or anonymised data only),
configured through `.env`. See `docs/decisions/0002-langfuse-hosting.md`. Azure templates
come later.
