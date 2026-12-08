# CLAUDE.md — Nevatal project profile

This file is the working profile for Claude Code in this repository. It records
what the project is, how it is deployed, the conventions that keep changes
consistent, and the architecture of the Agent World feature added on
2026-12-08.

## What this repository is

Nevatal is an independent AI studio. This repository contains the self-hosted
**Nevatal AI workspace** (`chat.nevatal.id`) and the public studio hub
(`nevatal.id`), both served from the same Docker Compose deployment.

| Path | What it is |
| --- | --- |
| `frontend/` | The signed-in AI tools workspace. React 19 + TypeScript + Vite 7 + Tailwind 3. 17 tools, BYOK (OpenAI / Gemini / OpenRouter), Django-backed. |
| `hub/` | The public marketing/studio site. React 19 + Vite + Tailwind + Framer Motion, static nginx build. |
| `backend/` | Django + DRF API, provider adapters, history/memory, Document AI and RAG. |
| `docker-compose.yml`, `deploy.sh` | Local/production compose helpers. |
| `frontend/docs/agent-events.md` | Contract for the Agent World integration. |
| `frontend/src/features/agent-world/` | The 2D pixel-art agent workspace. |

`~/nevatal_app/` outside this repo is the **deployment workspace** (compose
file plus a static `html/` build snapshot). The repo is the source of truth; do
not treat `nevatal_app/html` as source.

## Deployment comparison (checked 2026-12-08)

- Local `HEAD` and `origin/main` both point at `c45aef8` (`fix: resolve auth
  validation, key slot shifting, and CORS headers`), with a clean working tree.
- The current homelab (`homelab`, `100.103.187.52`) is running:
  - `nevatal_frontend` — `thirzq258/nevatal-frontend:c45aef864f34…` on port `5176`
  - `nevatal_backend` — `thirzq258/nevatal-backend:c45aef864f34…`
  - `nevatal_hub` — `thirzq258/nevatal-hub:c45aef864f34…` on port `5181`
- Therefore the deployed stack is built from the same commit as the local
  project at the time of this check. The image tag is the **git commit SHA**;
  a deployment matches the repo only when the tags match.
- Live surfaces: `https://chat.nevatal.id` (frontend) and `https://nevatal.id`
  (hub). The public site is the Christmas theme from `c272ddc`.
- The Agent World changes are in the working tree and are **not deployed**
  until the frontend image is rebuilt with a new commit SHA.

## Commands

```bash
# Frontend (run from frontend/)
npm install
npm run dev          # Vite, /api proxied to localhost:8000
npm run test         # vitest run
npm run lint         # eslint .
npm run build        # tsc -b && vite build && public-page generation
npx tsc -b           # typecheck only

# Hub (run from hub/)
npm run dev
npm run test
npm run build

# Backend (run from backend/)
python manage.py test
python manage.py runserver

# Stack
docker compose up -d --build
```

Verification used for the Agent World change: `npm run test` → **149 tests
passing**, `npm run lint` clean, `npx tsc -b` clean, `npm run build` succeeds.

## Conventions

- TypeScript is strict and enables `erasableSyntaxOnly`, `noUnusedLocals`,
  `noUnusedParameters`, and `verbatimModuleSyntax`. Use `import type` for types;
  no enums, namespaces, or constructor parameter properties.
- React 19, function components, `react-refresh` linting. A component file
  should export components only; keep constants and pure helpers in separate
  modules.
- Tailwind is v3 with the typography plugin. Do not add a UI framework or a new
  runtime dependency for the Agent World; CSS/steps animation is intentional.
- Tests are colocated (`*.test.ts` / `*.test.tsx`) with Vitest + Testing Library.
  The shared test setup supplies an in-memory `localStorage`.
- Comments explain *why*, not what. Prefer small pure modules with tests over
  large components with implicit state.
- Accessibility is a requirement: real buttons, labelled controls, text status,
  keyboard focus, `prefers-reduced-motion`.
- Never commit `.env`, credentials, cookies, API keys, or MinIO/Django secrets.
  The backend uses httpOnly cookie sessions; do not move a key into a URL or
  React state.

## Agent World (added 2026-12-08)

Agent World is a **full workspace section at `/agents`**, not a sidebar widget.
It shows a multi-floor apartment building and a multi-floor office building
side by side. Agents that are not working sleep in their apartments; when an
execution starts, the character wakes, walks through the transit lane, enters
the office and works at its desk. Completion/failure/idle walks the character
home to sleep again. A project-grouped roster and a details column show status,
place, project, task, duration, activity and links.

### Data flow

```
agent runtime → transport (SSE / WebSocket / snapshot fetch)
             → events.ts (whitelist, bounds, safe URLs)
             → reducer.ts (authoritative status + visual journey phases)
             → useAgentAnimation.ts (presentation timers only)
             → AgentWorldSection (buildings, roster, details)
```

Statuses always come from the runtime. Timers only move a character to the
room that the status already implies. Preview mode is the sole sample-data path
and is labelled `Preview` everywhere; it is never persisted.

### Key files

| File | Responsibility |
| --- | --- |
| `types.ts` | Statuses, events, snapshots, assignments, settings. |
| `events.ts` | Ingest boundary, SSE parser, dedupe/sanitisation. |
| `reducer.ts` | Lifecycle state machine, journeys, snapshots, activity. |
| `transport.ts` | SSE (fetch stream), WebSocket, demo; reconnect/backoff. |
| `services.ts` | Snapshot fetch (same-origin cookies) and project grouping. |
| `layout.ts`, `assignments.ts` | Dynamic floors/rooms and sticky non-overlapping placement. |
| `storage.ts` | Versioned localStorage for settings, placement and snapshot. |
| `useAgentWorld.ts` | Hook: transport lifecycle, reconciliation, persistence. |
| `useAgentAnimation.ts` | Reduced motion, journey timers, clip classes. |
| `sprites.ts`, `palette.ts`, `RoomScene.tsx`, `PixelCharacter.tsx` | Pixel art. |
| `AgentWorldPage.tsx` | `/agents` route and hook wiring. |
| `AgentWorldSection.tsx` | Section layout: buildings, transit, roster, details. |
| `AgentBuilding/Room/Character`, `TransitLane`, `ProjectRoster` | UI pieces. |
| `AgentDetailsPanel.tsx`, `AgentWorldSettings.tsx` | Inspector and environment settings. |
| `frontend/docs/agent-events.md` | Event contract and security notes. |
| `frontend/scripts/mock-agent-events.mjs` | Local SSE + snapshot server. |

Navigation lives in `tools.ts` (`WORKSPACE_PAGES`) and `App.tsx`
(`/agents` route). The sidebar links to the section; the world itself is not in
the sidebar.

### Configuration

`VITE_NEVATAL_AGENT_EVENTS_URL`, `VITE_NEVATAL_AGENT_STATE_URL`,
`VITE_NEVATAL_AGENT_TRANSPORT` (see `frontend/.env.example`). Vite reads them at
startup, so restart the dev server after changing them.

### Security invariants

- Event and snapshot payloads are untrusted: unknown fields are dropped, text is
  bounded, progress clamped, colours validated as hex, links restricted to
  http(s). Do not render raw payload fields.
- No credential belongs in a URL, localStorage, the reducer or the DOM. The
  snapshot/SSE requests use `credentials: 'same-origin'`; put authentication in
  a same-origin proxy.
- Project and profile contexts are separate fields and are never merged; agent
  IDs are unique.

### Known limitation

This repository has no agent-runtime backend. The UI is complete and speaks the
documented contract; real executions appear once a runtime is connected through
a same-origin proxy (or the included mock server is used for development). Do
not claim the preview data is live.

## Deployment notes

- A production deploy means: commit the change, build/push the frontend image
  tagged with the new SHA, then update the compose stack. Deploying is an
  outward-facing action; confirm with the owner before doing it.
- Keep `main` history intact: no force-push, history rewrite or branch deletion.