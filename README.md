# Ember One (web UI)

AI sales copilot and CRM: live call answers, post-call summaries and follow-up nurturing for sales teams.
This repository is the web app. The backend (API, realtime service, worker, database) is in the
**EmberOne-Backend** repository. (The product was called Ember-Ai; this repository keeps that name.)

## Repository layout

| Path | What lives there |
| --- | --- |
| `web/` | Next.js app (the UI). Runs on mock data by default |
| `packages/ui` | Design tokens and components (`@ember/ui`) |
| `packages/api` | API client hooks and the mock backend (`@ember/api`) |
| `packages/live` | Live-call client (`@ember/live`) |
| `contracts/` | Snapshot of the backend's generated API contract; refresh it from the backend repository |
| `docs/` | Frontend plan, UI design prompt and decision records (`docs/decisions/`) |

## Local development

Needs Node 20+ and pnpm (`corepack enable` picks the pinned version).

```
pnpm install
pnpm dev          # start the app at http://localhost:3000 (mock data)
pnpm check        # lint, format, types and tests
pnpm build        # production build
pnpm e2e          # Playwright tests
```

`NEXT_PUBLIC_API_MODE=mock|live` and `NEXT_PUBLIC_API_URL` choose the data source (see `.env.example`). They are fixed
at build time ([ADR 0013](docs/decisions/0013-mock-data-layer.md)). To run against a local backend, start the backend
repository first, then `NEXT_PUBLIC_API_MODE=live NEXT_PUBLIC_API_URL=http://localhost:8000 pnpm dev`.

## Docker

```
docker compose up --build        # web on http://localhost:3000, mock data
```

The image is built from `web/Dockerfile` with the repository root as context ([ADR 0016](docs/decisions/0016-docker-images.md)).
The backend has its own Docker setup in its repository.

## UI practices

The full rules are in [AGENTS.md](AGENTS.md); the design language is in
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

## API practices (how the UI uses the API)

The backend repository owns the API and its rules (`/api/v1`, plural nouns, problem+json errors, cursor pagination,
tenant-scoped data, role per route). The UI side of that contract:

- The generated OpenAPI spec and TypeScript client are the contract; never hand-write request or response types that the client already provides.
- Only `packages/api` talks to the backend. Components use its hooks; they never call `fetch` directly.
- Handle the standard error shape (`application/problem+json`) in one place and show the loading, empty and error states from the UI practices above.
- List screens use cursor pagination (`?cursor=&limit=`, default 50, maximum 200); never assume a list is complete.
- When the backend changes an endpoint, refresh `contracts/` from its repository, update the hooks and the mock handlers together, and run `pnpm check`.
