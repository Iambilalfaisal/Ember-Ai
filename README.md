# Ember One

AI sales copilot and CRM: live call answers, post-call summaries and follow-up nurturing for sales teams.
(The product was called Ember-Ai; the repository keeps that name.)

## Repository layout

| Path | What lives there |
| --- | --- |
| `web/` | Next.js app (the UI). Runs on mock data by default |
| `packages/ui`, `packages/api`, `packages/live` | Shared design tokens/components, API client + mock backend, live-call client |
| `backend/` | Python 3.12 FastAPI modular monolith: API, realtime service, worker |
| `contracts/` | Generated OpenAPI spec and TypeScript client (the API contract) |
| `infra/` | Docker Compose and deployment infrastructure |
| `docs/` | Architecture, plans and decision records (`docs/decisions/`) |
| `eval/` | Evaluation harness for the AI tasks |

## Quick start with Docker

Needs Docker only. From the repo root:

```
cp .env.example .env     # once; add EMBER_AI__OPENAI_API_KEY if you want real AI calls
docker compose -f infra/docker-compose.yml --profile app up --build
```

| Service | URL / port |
| --- | --- |
| Web | http://localhost:3000 |
| API (`/health/live`, `/docs`) | http://localhost:8000 |
| Realtime (WebSocket) | http://localhost:8001 |
| Postgres / Redis | 5433 / 6379 |

Migrations run automatically before the API starts. Details and options: [infra/README.md](infra/README.md),
[ADR 0016](docs/decisions/0016-docker-images.md).

## Local development (without Docker for the app)

Rules for contributors and agents are in [AGENTS.md](AGENTS.md); the build order is in
[docs/foundation-plan.md](docs/foundation-plan.md). Backend commands run from `backend/`:

```
cd backend
uv sync                          # install dependencies
cp ../.env.example ../.env       # then edit it
uv run pre-commit install        # run ruff on every commit
uv run poe dev                   # start Postgres and Redis (needs Docker)
uv run poe migrate               # apply database migrations
uv run poe api                   # run the HTTP API (port 8000)
uv run poe realtime              # run the live-call WebSocket service (port 8001)
uv run poe worker                # run the background worker (needs Redis from `poe dev`)
uv run poe scheduler             # run periodic (cron) jobs, once any exist
uv run poe openapi               # regenerate contracts/ (OpenAPI, TypeScript client, realtime types; needs Node 20+)
uv run poe eval                  # run the evaluation harness, write a report to eval/reports/ (see eval/README.md)
uv run poe check                 # lint, types, import rules, tests, contracts drift
uv run poe                       # list all tasks
EMBER_RUN_LIVE_TESTS=1 uv run pytest -m live   # real OpenAI smoke test (needs EMBER_AI__OPENAI_API_KEY; costs cents)
```

Calling the API locally without Entra: put a dev signing key in `.env` (see `.env.example`),
create a tenant with `uv run python scripts/create_tenant.py --name "Demo" --admin-email you@example.test`
(it prints the ids and the exact `dev_token.py` command), then send
`Authorization: Bearer <token>`. Dev tokens work only when `EMBER_ENV=local`
([ADR 0004](docs/decisions/0004-tenancy-and-authentication.md)). New modules are generated with
`uv run python scripts/new_module.py <name>`; see [docs/architecture.md](docs/architecture.md).

## UI practices

The full rules are in [AGENTS.md §13](AGENTS.md); the design language is in
[docs/ui-design-prompt.md](docs/ui-design-prompt.md) and the mock data layer in
[ADR 0013](docs/decisions/0013-mock-data-layer.md).

- One branch and one pull request per frontend task, and the task's "Done when" must be true and `pnpm check` must pass.
- Routes in `web/src/app` stay thin: no logic, they only compose features.
- Features import other features only through their `index.ts`.
- Components never import `packages/api/src/mock`. Data comes only from the `@ember/api` hooks, so switching from mock to live changes nothing in the UI.
- Colours, radii, shadows, spacing and motion come from `@ember/ui` tokens. No raw hex values or one-off pixel values.
- Every screen has loading, empty and error states.
- Everything is reachable by keyboard with a visible focus ring, and animation respects `prefers-reduced-motion`.
- Copy (labels, empty states, errors) follows `docs/ui-design-prompt.md`.
- `NEXT_PUBLIC_API_MODE=mock|live` and `NEXT_PUBLIC_API_URL` choose the data source; they are fixed at build time.

## API practices

The full rules are in [AGENTS.md §5](AGENTS.md) and [ADR 0009](docs/decisions/0009-contracts.md) (contract) and
[ADR 0004](docs/decisions/0004-tenancy-and-authentication.md) (tenancy and auth).

- Routes live under `/api/v1` and use plural nouns (`/api/v1/contacts`).
- Request and response bodies are Pydantic schemas, never ORM objects.
- Errors are `application/problem+json`, raised as `AppError`; clients never see stack traces.
- List endpoints use cursor pagination: `?cursor=&limit=` (default 50, maximum 200).
- Every route declares the role allowed to call it, and every query is scoped to the caller's tenant.
- The generated OpenAPI spec is the contract. After changing an endpoint run `uv run poe openapi` to regenerate `contracts/`; CI fails if it drifts.
- Database changes ship as Alembic migrations in the same pull request. A new setting goes in `.env.example`, and a significant decision gets an ADR (`docs/decisions/0000-template.md`).
- Small pull requests with conventional commit messages, and `uv run poe check` passes before you open one.
