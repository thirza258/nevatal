# Agent world event contract

Agent World is one section of the studio homepage (`https://nevatal.id/#agent-world`)
and a **view** of an agent runtime. It never invents a status: the runtime sends a snapshot and events, and the world places the
characters in the room that the status implies.

```
Agent runtime
   │  snapshot + events
   ▼
Transport (SSE / WebSocket / snapshot fetch)   src/features/agent-world/transport.ts
   ▼
Ingest + field whitelist                       src/features/agent-world/events.ts
   ▼
Reducer / lifecycle state machine              src/features/agent-world/reducer.ts
   ▼
Visual journey timers (presentation only)      src/features/agent-world/useAgentAnimation.ts
   ▼
Section + details column                       src/features/agent-world/AgentWorld*.tsx
```

## Configuration

Vite exposes only `VITE_*` variables. Set them in `frontend/.env.local` (never
commit that file) or in the deployment environment, then restart Vite or rebuild.

| Variable | Purpose |
| --- | --- |
| `VITE_NEVATAL_AGENT_STATE_URL` | `GET` returning the snapshot below. Fetched once at start; also re-fetched after every SSE/WebSocket reconnect. With no events URL this is a snapshot-only world. |
| `VITE_NEVATAL_AGENT_EVENTS_URL` | `text/event-stream` endpoint, or a `ws://` / `wss://` URL. |
| `VITE_NEVATAL_AGENT_TRANSPORT` | `auto` (default), `sse`, `ws`, or `none` to disable the live transport. |

If neither URL is set, the hub section starts in clearly labelled **Preview** so the
buildings are not empty; the source chip always says whether it is live or preview.
Preview is sample data, labelled `Preview` in the header, and is never written
to the saved snapshot. The preview gives every project in `src/data/projects.ts`
one Claude profile, so the whole studio appears in the roster and both buildings;
a project added to the catalogue without a curated persona still gets a neutral
idle profile.

### Authentication and CORS

Both fetches use `credentials: 'same-origin'`. The recommended deployment is a
same-origin reverse-proxy route (for example `/api/agent-state/` and
`/api/agent-events/`) that authenticates the browser with its existing cookie
and attaches any upstream credential server-side.

Never put a credential in `eventsUrl`, `stateUrl`, a query string or state; the
UI renders the configured URLs, and event payloads are whitelisted before they
reach React. If a runtime requires a bearer token, add it in the reverse proxy.
A cross-origin endpoint must answer preflights with `Cache-Control`,
`Last-Event-ID` and `Accept` in `Access-Control-Allow-Headers`.

## Snapshot

```json
{
  "version": 1,
  "generatedAt": "2026-12-08T10:00:00.000Z",
  "projects": [
    { "id": "project-cloud", "name": "Nevatal Cloud", "url": "https://cloud.nevatal.id" }
  ],
  "agents": [
    {
      "id": "agent-maya",
      "name": "Maya",
      "provider": "claude",
      "profileId": "profile-maya",
      "appearance": {
        "palette": "ember",
        "hairColor": "#3b2737",
        "outfitColor": "#c94f4f",
        "accessory": "headphones"
      },
      "project": { "id": "project-cloud", "name": "Nevatal Cloud" },
      "status": "working",
      "location": "office",
      "currentExecution": {
        "id": "exec-123",
        "task": "Ship the billing bridge",
        "projectId": "project-cloud",
        "progress": 0.42,
        "startedAt": "2026-12-08T09:49:00.000Z",
        "logsUrl": "https://cloud.nevatal.id/runs/exec-123"
      },
      "lastCompletedExecution": {
        "id": "exec-118",
        "task": "Add the webhook tests",
        "startedAt": "2026-12-08T08:00:00.000Z",
        "completedAt": "2026-12-08T08:41:00.000Z",
        "progress": 1
      },
      "recentActivity": [
        {
          "id": "activity-1",
          "at": "2026-12-08T09:49:00.000Z",
          "type": "agent.execution.started",
          "summary": "Maya started the billing bridge."
        }
      ],
      "conversationUrl": "https://cloud.nevatal.id/agents/agent-maya",
      "profileUrl": "https://cloud.nevatal.id/profiles/profile-maya"
    }
  ]
}
```

`GET` may also wrap the object in the app's usual `{ "data": ... }` envelope.

- `status`: `idle`, `starting`, `working`, `paused`, `completed`, `failed`, `disconnected`.
- `location`: `apartment`, `commuting`, `office`. If omitted, it is inferred from status.
- `appearance.palette`: one of `ember`, `ocean`, `moss`, `dusk`, `sand`, `rose`, `slate`, `mint`.
  Colours are accepted only as six-digit hex. `accessory`: `none`, `headphones`, `glasses`.
- URLs are rendered only when they are `http` or `https`.
- Unknown fields — including anything credential-shaped — are dropped at ingest.
  Text is single-line and bounded; `progress` is clamped to `0..1`.

## Events

SSE frames use `data:` with a JSON body (an optional `event: snapshot` frame may
carry a snapshot). WebSocket frames carry the same JSON. The flat shape is
preferred; a nested `payload` object with the same field names is also accepted.

```json
{
  "id": "evt-000123",
  "type": "agent.execution.started",
  "occurredAt": "2026-12-08T10:00:00.000Z",
  "sequence": 42,
  "agentId": "agent-maya",
  "execution": {
    "id": "exec-123",
    "task": "Ship the billing bridge",
    "projectId": "project-cloud",
    "startedAt": "2026-12-08T10:00:00.000Z",
    "progress": 0.01
  }
}
```

| `type` | Effect |
| --- | --- |
| `agent.registered` | Adds/updates identity, appearance, project and links. A new agent starts idle in its apartment. `agent` is required (or has arrived earlier). |
| `agent.started` | Marks the process `starting`; the character prepares at home. |
| `agent.idle` | Sets `idle`; a character still in the office walks home. |
| `agent.updated` | Merges presentation fields (name, provider, profile, appearance, project, links) without touching status. |
| `agent.execution.started` | Sets `working`, stores the execution and starts the walk from apartment → office. |
| `agent.execution.progress` | Updates task/progress; resumes a paused agent. No activity-spam in the ticker. |
| `agent.execution.paused` | Sets `paused`; the character stays at the desk with the waiting clip. |
| `agent.execution.completed` | Sets `completed`, moves the run to `lastCompletedExecution` and walks the character home. |
| `agent.execution.failed` | Sets `failed`, preserves `error` and returns the character home. Never shown as a success. |
| `agent.execution.cancelled` | Sets `idle`, records the run and returns the character home. |
| `agent.disconnected` | Sets `disconnected` and walks the character home. |

`occurredAt` / `occurred_at` / `at` are accepted. `id` is recommended; without
one the world derives an id from type, agent and timestamp. `agentId` or
`agentId`-in-`payload` is required for per-agent events; a full `agent` in the
event also registers an unknown agent.

### Ordering, duplicates and reconnects

- Duplicate event ids are ignored.
- When `sequence` is present it must increase per agent; an older sequence is
  ignored rather than replaying stale state.
- The reducer is the only writer; event handlers never trust payloads directly.
- On every successful connection the world re-fetches the snapshot and merges it
  over local state, preserving placement, activity and history, and settling
  characters where the authoritative status says they are (no replayed commutes).
- Placement (apartment and desk) is local, sticky and persisted in
  `localStorage` under `nevatal.agentWorld.assignments.v1`; it is never part of
  the snapshot. Agents are seated by roster order, so two agents can never share
  a room.
- The roster and recent activity are stored under
  `nevatal.agentWorld.snapshot.v1` so a reload restores positions before the
  next snapshot arrives. Preview data is never stored.

## Local development

`hub/scripts/mock-agent-events.mjs` serves both endpoints, with CORS for a
cross-origin dev setup:

```bash
node hub/scripts/mock-agent-events.mjs
# terminal 2
cd hub
VITE_NEVATAL_AGENT_EVENTS_URL=http://127.0.0.1:8787/agent-events \
VITE_NEVATAL_AGENT_STATE_URL=http://127.0.0.1:8787/agent-state \
npm run dev
```

Or leave the URLs unset and use **Environment settings → Preview data**; that is
the UI-only path and needs no server.

## Accessibility and motion

- Every character is a real `<button>`; its label carries name, status, current
  clip, place, project and task.
- Every status also appears as text (chips, roster, details) and the activity
  ticker is an `aria-live="polite"` region.
- `prefers-reduced-motion` disables the stepped CSS animations and the JS journey
  timers jump straight to the destination.
- Status shows through an icon **and** a written label, not colour alone.