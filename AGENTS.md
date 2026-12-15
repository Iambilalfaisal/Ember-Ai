# AGENTS.md — Ember One UI engineering rules

Read this file before writing any code. These rules apply to every task in this repository.
If a task conflicts with this file, stop and ask; do not guess.

Ember One is an AI sales copilot and CRM. Reps get grounded, plain-language answers live on sales calls,
post-call summaries and follow-up drafts, and a daily "My Day" list of opportunities that need attention.
This repository is the web UI. The Python backend (API, realtime service, worker, database, AI) lives in the
**EmberOne-Backend** repository and has its own rules.

---

## 1. Repository layout

```
Ember-Ai/
├── web/            # Next.js + TypeScript app (the UI)
├── packages/
│   ├── ui/         # design tokens and components (@ember/ui)
│   ├── api/        # API client hooks and the mock backend (@ember/api)
│   └── live/       # live-call client (@ember/live)
├── contracts/      # snapshot of the backend's generated API contract (see section 3)
├── docs/           # plans, design prompt and decision records (docs/decisions/)
├── spikes/         # throwaway experiments; never imported by app code
└── desktop/        # placeholder, not planned (the product is web-first)
```

---

## 2. Frontend rules

The frontend is built to `docs/frontend-plan.md` and looks, moves and speaks as defined in
`docs/ui-design-prompt.md`. Read both before starting a frontend task, and follow section 9 of the
design prompt for every screen.

- One branch and one pull request per frontend task (FE0 to FE9).
- Routes in `app/` contain no logic: they render a screen from a feature.
- Features import other features only via their `index.ts`.
- Components never import from `packages/api/src/mock`. Data comes only from `@ember/api` hooks.
- All colours, radii, shadows, spacing and motion come from `@ember/ui` tokens. No raw hex values
  in feature code.
- Every screen has loading (skeleton), empty and error states.
- Every interactive element is keyboard reachable with a visible focus style.
- All motion respects `prefers-reduced-motion`.
- User-facing text follows the writing rules in `docs/ui-design-prompt.md`.
- A frontend task is finished when its "Done when" items are true and `pnpm check` passes,
  locally and in CI.

---

## 3. Working with the backend

- The backend repository owns the API contract. The generated OpenAPI spec, TypeScript client and realtime
  types come from there; do not edit them by hand. `contracts/` here is a snapshot to be refreshed from the
  backend repository whenever the API changes.
- Data comes from `@ember/api` hooks only. `NEXT_PUBLIC_API_MODE=mock|live` and `NEXT_PUBLIC_API_URL` choose
  the source; they are fixed at build time (ADR 0013).
- Never call the backend directly from a component; add or change a hook in `packages/api`.

---

## 4. Security and privacy

- No secrets in git. Keep `.env.example` current with every new setting (no real values).
- Mock data is fake. Never put real customer, call or transcript data in the repository, fixtures or screenshots.
- Never write personal data, transcript text or email bodies to the browser console or logs.

---

## 5. Workflow

- Small pull requests, one task each. Conventional commits (`feat:`, `fix:`, `chore:`).
- Before opening a PR, run `pnpm check` (lint, format, types, tests).
- Record significant decisions as ADRs in `docs/decisions/` (template in `0000-template.md`).
- Do not add a dependency without stating why in the PR description.
- Code in `spikes/` is throwaway; never import from it.

---

## 6. Definition of done (every task)

- Acceptance criteria in the task are met and demonstrated by tests.
- `pnpm check` passes locally and in CI.
- New settings are in `.env.example`; new decisions have an ADR.
