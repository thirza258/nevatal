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
| `frontend/` | The signed-in AI tools workspace. React 19 + TypeScript + Vite 7 + Tailwind 3. 17 tools, BYOK (OpenAI / Gemini / OpenRouter), Django-backed. No Agent World. |
| `hub/` | The public marketing/studio site. React 19 + Vite + Tailwind + Framer Motion, static nginx build. Contains the Agent World homepage section. |
| `backend/` | Django + DRF API, provider adapters, history/memory, Document AI and RAG. |
| `docker-compose.yml`, `deploy.sh` | Local/production compose helpers. |
| `hub/docs/agent-events.md` | Contract for the Agent World integration. |
| `hub/src/features/agent-world/` | The 2D pixel-art apartment/office section. |

`~/nevatal_app/` outside this repo is the **deployment workspace** (compose
file plus a static `html/` build snapshot). The repo is the source of truth; do
not treat `nevatal_app/html` as source.

## Deployment comparison (updated 2026-12-08 after the hub theme)

- Local `HEAD` and `origin/main` were at `2178eb7` (`style(agent-world): match
  the hub paper/ink/sun theme`) when the stack was deployed. Any later
  docs-only commits may sit ahead of the deployed image; the image tag is what
  matters.
- The current homelab (`homelab`, `100.103.187.52`) runs:
  - `nevatal_frontend` — `thirzq258/nevatal-frontend:2178eb77a8f785918b3195f5099c4fa46e4c1dd4` on port `5176`
  - `nevatal_backend` — `thirzq258/nevatal-backend:2178eb77a8f785918b3195f5099c4fa46e4c1dd4`
  - `nevatal_hub` — `thirzq258/nevatal-hub:2178eb77a8f785918b3195f5099c4fa46e4c1dd4` on port `5181`
- The image tag is the **git commit SHA**; a deployment matches the repo only
  when the tags match. Agent World is in the **hub** image and renders as the
  homepage section `#agent-world`; the chat frontend image no longer contains
  the old `/agents` route or the sidebar link.
- Live surfaces: `https://chat.nevatal.id` (frontend) and `https://nevatal.id`
  (hub, where Agent World now lives). `chat.nevatal.tech` is the older hostname.
- **Host allowlist**: the server's `~/nevatal_app/.env` must include
  `chat.nevatal.id` in `ALLOWED_HOSTS`, and both `https://chat.nevatal.id` and
  `https://chat.nevatal.tech` in `CORS_ALLOWED_ORIGINS` and
  `CSRF_TRUSTED_ORIGINS`. It previously had only `.tech`, which made every
  `.id` API call return 400 (Django `DisallowedHost`). Keep both hosts unless
  the old domain is retired.
- **CI deploy step is broken**: `deploy.sh` is copied to the server over SSH,
  and that step has failed on recent runs. The build jobs succeed and push the
  SHA-tagged images to Docker Hub; deploy the homelab manually with
  `cd ~/nevatal_app && IMAGE_TAG=<sha> ./deploy.sh`. Do not assume a green
  workflow means the stack was updated.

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

Verification used for the Agent World move: `frontend` → **66 tests**, `hub` →
**104 tests**, both lint/typecheck clean, both production builds succeed.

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

## Agent World (moved to the hub, 2026-12-08)

Agent World is **one section of the public studio homepage** at
`https://nevatal.id/#agent-world`. It is not in the chat workspace and not a
separate route. It shows a multi-floor apartment building and a multi-floor
office building side by side. Agents that are not working sleep in their
apartments; when an execution starts, the character wakes, walks through the
transit lane, enters the office and works at its desk. Completion/failure/idle
walks the character home to sleep again. A project-grouped roster and a details
column show status, place, project, task, duration, activity and links.

The hub is public, so with no runtime configured the section starts in a
clearly labelled **Preview** and the source chip always says `Preview` or the
live connection state. A configured runtime replaces the sample data with real
agent state.

Styling follows the hub design system: white/paper-2 cards with ink borders and
type, sun/cobalt/plum accents, light apartment/office scenes with cobalt
screens and sun/soft-blue rugs, and Geist Mono labels. Keep new UI inside those
tokens; do not reintroduce the old navy dark theme.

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
| `hub/src/sections/AgentWorldShowcase.tsx` | Homepage section wrapper and hook wiring. |
| `AgentWorldSection.tsx` | Section board: toolbar, buildings, transit, roster, details. |
| `AgentBuilding/Room/Character`, `TransitLane`, `ProjectRoster` | UI pieces. |
| `AgentDetailsPanel.tsx`, `AgentWorldSettings.tsx` | Inspector and environment settings. |
| `hub/docs/agent-events.md` | Event contract and security notes. |
| `hub/scripts/mock-agent-events.mjs` | Local SSE + snapshot server. |

The section is mounted directly in `hub/src/pages/HomePage.tsx` after
`AIHubSection`; it has `id="agent-world"` and no route/nav entry of its own.

### Configuration

`VITE_NEVATAL_AGENT_EVENTS_URL`, `VITE_NEVATAL_AGENT_STATE_URL`,
`VITE_NEVATAL_AGENT_TRANSPORT` (see `hub/.env.example`). The hub Dockerfile
forwards them as build args; Vite reads them at build time, so rebuild the hub
after changing them. With both unset the homepage section uses labelled Preview
data.

### Security invariants

- Event and snapshot payloads are untrusted: unknown fields are dropped, text is
  bounded, progress clamped, colours validated as hex, links restricted to
  http(s). Do not render raw payload fields.
- The hub is **public**: a live source must be a public, read-only projection.
  Agent names, providers, profiles and project names become visible to every
  visitor. Do not connect an internal/personal runtime without deciding what may
  be shown.
- No credential belongs in a URL, localStorage, the reducer or the DOM. The
  snapshot/SSE requests use `credentials: 'same-origin'`; put authentication in
  a read-only proxy.
- Project and profile contexts are separate fields and are never merged; agent
  IDs are unique.

### Known limitation

This repository has no agent-runtime backend. The UI is complete and speaks the
documented contract; real executions appear once a runtime is connected through
a public read-only proxy (or the included mock server is used for development).
Do not claim the preview data is live.

## Deployment notes

- A production deploy means: commit the change, build/push the images tagged
  with the new SHA, then update the compose stack. Deploying is an outward-facing
  action; confirm with the owner before doing it.
- The Agent World now ships in the **hub** image (`nevatal-hub`), not the chat
  frontend image. A frontend rebuild is only needed to remove the old section.
- Keep `main` history intact: no force-push, history rewrite or branch deletion.