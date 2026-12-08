# Nevatal - AI Functions Hub

Nevatal is a comprehensive AI application that combines multiple AI functionalities into a single, easy-to-use platform. The application consists of a React frontend and a Django backend that integrates various AI capabilities. You bring your own OpenAI, Google Gemini or OpenRouter API key; every request is made with it.

## Features

The seventeen tools in the workspace, as defined in
[`frontend/src/tools.ts`](./frontend/src/tools.ts):

- **Prompt** — open-ended chat with the model
- **Explainer** — concepts explained at the depth you choose
- **Writer** — turn a brief into a finished draft
- **Rewriter** — rework text towards a specific goal
- **Proofreader** — fix errors without losing your voice
- **Summarizer** — condense long text into the shape you need
- **Copywriting** — marketing copy shaped for its channel
- **Email Builder** — draft an email from its context
- **Social Caption** — captions shaped for TikTok, Instagram, LinkedIn or X
- **Idea Generator** — a numbered brainstorm: names, business ideas, angles
- **Translator** — translate with control over register
- **Sentiment Analysis** — judge the tone of feedback and reviews
- **Document AI** — RAG chat over the contents of an uploaded PDF
- **Image Generation** — generate an image from a description
- **Data Analysis** — upload a CSV and get insights and charts back
- **Data Formatter** — clean, validate and convert pasted data
- **Batch Runner** — run one tool over many inputs at once

Document AI and Image Generation require a Google Gemini key; the rest work
with any of the three providers. An OpenRouter key can also pick which model
the tools run on, from OpenRouter's whole catalogue.

The public **Courses** section has six free, self-paced courses covering these
tools, with eighteen lessons, worked examples, exercises and result checklists.
Reading needs no API key; practicing in a tool uses the learner's own provider key.

### Agent World

The workspace has a dedicated **Agent World** section at `/agents`. It shows a
2D pixel-art apartment building and office building side by side. Agents that
are not working sleep in their apartments; when an execution starts, the
character wakes, walks through the transit lane, enters the office and works at
its desk. When the execution finishes, it walks home and goes back to sleep.
Floor navigation, a project-grouped roster and a details column show status,
place, project, task, duration, recent activity and links.

Placements are sticky between sessions, floors grow with the roster, and the
world is driven by real agent events — point `VITE_NEVATAL_AGENT_EVENTS_URL`
and `VITE_NEVATAL_AGENT_STATE_URL` at your runtime (see the
[event contract](./frontend/docs/agent-events.md)). Until a source is connected
the section's empty state offers clearly labelled **Preview** sample data; the
included [`mock-agent-events.mjs`](./frontend/scripts/mock-agent-events.mjs)
serves the contract locally.

## Getting Started

### Prerequisites

- Docker
- Docker Compose

### Running the Application

1. Clone the repository:
   ```bash
   git clone https://github.com/thirza258/nevatal.git
   cd nevatal
   ```

2. Rename .env.example to .env

3. Build and run with Docker Compose:
   ```bash
   docker-compose up --build
   ```

3. Access the application:
   - Frontend: http://localhost
   - Backend API: http://localhost:8000

### Development Setup

For local development without Docker:

1. Frontend setup:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

2. Backend setup:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py runserver
   ```

### Running the tests

```bash
cd backend && python manage.py test     # Django: views, providers, key slots, usage
cd frontend && npm test                 # Vitest: conversations, public courses, routing and SEO
```

### Configuration

If you want to change some of the configuration, adjust the environment variable values in the `.env` file.  
You can refer to the provided example in [`.env.example`](./.env.example):

```
ALLOWED_HOSTS="localhost, 127.0.0.1"
SECRET_KEY="SecretKey"

DATABASE_URL=postgres://postgres:admin123@db:5432/postgres
DEVELOPMENT_MODE=False

POSTGRES_DB="postgres"
POSTGRES_USER="postgres"
POSTGRES_PASSWORD="admin123"
```

### Public courses and SEO

The public pages are `/`, `/about`, `/courses` and `/courses/:slug` for each
course in [`catalog.ts`](./frontend/src/courses/catalog.ts). Course content is
in [`lessons.ts`](./frontend/src/courses/lessons.ts). Each course has three
lessons with a worked example, an exercise and checks for the result. The
homepage, footer and workspace sidebar link to the catalog.

Courses and About render independently of the API key session check, including
for returning visitors with a stale provider in localStorage. AI tools, usage,
memory and saved history still require a key and are excluded from the sitemap.
When a learner follows a course link to a tool, the key form preserves that
destination and opens it after sign-in without sending an AI request.

`npm run build` compiles the app, then runs
[`generate-public-pages.mjs`](./frontend/scripts/generate-public-pages.mjs).
It renders the same React public pages into static HTML in `dist/`, including
their titles, descriptions, canonical URLs, social metadata and structured data.
No running backend or API key is needed for this build. The browser mounts the
interactive app over this HTML. Without JavaScript, lessons and navigation
remain readable and the landing page's API key form stays disabled.

[`seo.ts`](./frontend/src/seo.ts) supplies metadata and the public route list.
The build regenerates [`sitemap.xml`](./frontend/public/sitemap.xml) from that
list and copies it to `dist/`. To update only the checked-in sitemap:

```bash
cd frontend && npm run sitemap
```

When adding a course, add its metadata and lessons, set its `updated` date to
the actual content revision date, and rebuild. Use stable slugs: they are the
public URLs. Update the other public pages' dates in `seo.ts` when their content
changes. Tests check sitemap consistency, public access, exercise navigation,
static lesson content and metadata restoration between routes.

The landing page's tool cards and FAQ use `TOOL_GROUPS` in
[`tools.ts`](./frontend/src/tools.ts). The FAQ structured data uses the visible
FAQ array; course and breadcrumb structured data use the visible course data.
Each public page has its own canonical URL, also updated on client navigation.
Unknown course URLs show a noindex page, and production nginx returns HTTP 404
for them. Other unknown workspace URLs retain the SPA fallback.

To change the public origin, update `SITE_URL` in `constant.ts`, the static
product/image URLs in `index.html`, and the `Sitemap:` URL in `robots.txt`, then
regenerate the sitemap and rebuild. `og-image.png` (1200×630) is the shared
social preview card.

The tool pages and public lesson content are separate lazy chunks, keeping
the full lessons out of the homepage bundle. Inter is requested from
`index.html` so font loading can start alongside the stylesheet. Nginx gzips
text responses, caches fingerprinted `/assets/` for a year, and serves public
HTML with `no-cache` so content updates are picked up after deployment.

### API key handling

The provider API key never travels in clear text:

1. The browser fetches `GET /api/v1/public-key/` — the backend's RSA public key.
2. It encrypts the key with WebCrypto (RSA-OAEP, SHA-256) and sends it as
   `Authorization: Bearer rsa:<key_id>:<base64>`.
3. Only the backend can unwrap it, so nginx, the tunnel, and any request log in
   between see ciphertext.
4. Once validated, the key is stored as an httpOnly cookie encrypted with
   `SECRET_KEY`, and later requests use that cookie instead of the key.

The private key comes from `API_KEY_PRIVATE_KEY` when set; otherwise the
backend generates one on first use and keeps it in `media/.keys/`, which is on
the persistent volume. This sits on top of HTTPS rather than replacing it, and
it does not protect against a compromised frontend, which necessarily sees the
key before encrypting it. Unencrypted keys are still accepted, so a page served
without a secure context (where WebCrypto is unavailable) can still sign in.

The key is **never written to the database**. Chat records carry only a one-way
fingerprint (`api_key_hash`), which is what scopes history, usage and Document
AI folders to whoever owns them. A `ChatRecord.api_key` column used to hold the
key re-encrypted with a cipher derived from `SECRET_KEY`; it was removed in
migration `0007`, because a database dump plus that secret was enough to
recover live provider keys.

### Security

The settings module fails closed rather than falling back to something
guessable:

| Setting | Behaviour |
| --- | --- |
| `SECRET_KEY` | No production default. The app refuses to start without one. |
| `DEBUG` | Defaults to `False`. |
| `DATABASE_URL` | Required whenever `DEVELOPMENT_MODE` is off. |
| `CORS_ALLOWED_ORIGINS` | `*` is rejected at boot, since credentials ride these requests. |

`SECRET_KEY` is not only Django's signing key here — `core.helper` derives the
cipher for the API-key cookies from it. A guessable value means a captured
cookie can be decrypted into a live provider key, and a forged one accepted.
**If it was ever left at the old `"SecretKey"` default, treat every key ever
entered as exposed and rotate it:**

```bash
python3 -c 'import secrets; print(secrets.token_urlsafe(64))'
```

Rotating it invalidates every existing cookie, so users re-enter their key
once. It also changes the fingerprint that history and documents are filed
under — set `API_KEY_FINGERPRINT_SALT` to the **previous** `SECRET_KEY` to keep
that data attached to its owners.

Other defences, and what each is for:

- **Cookies** are `httpOnly`, `Secure` (via `SECURE_COOKIES`, which is its own
  switch rather than being read off `DEBUG`) and `SameSite=Strict`. Strict is
  load-bearing: DRF exempts its views from CSRF checks, so for every
  state-changing endpoint this attribute is the only thing stopping another
  site from posting as the visitor and spending their credit. Do not relax it.
- **Throttling** — `ANON_THROTTLE_RATE` (default `180/min`) applies to every
  endpoint, all of which are unauthenticated and most of which spend the
  caller's provider credit. Set `NUM_PROXIES` (2 behind Cloudflare plus nginx)
  so the limit counts the real caller. The Batch page fans out deliberately, so
  raise this rather than lowering it if batch runs stall.
- **Uploads** are checked for size, extension and declared type before any
  parser sees them (`core.helper.validate_upload`); neither PyPDF2 nor pandas
  streams, so an unbounded upload is an unbounded allocation. Stored filenames
  are sanitised, and an upload can never be named `index.pkl` — that file is
  unpickled on read, in the same folder uploads are written to.
- **Response headers** — CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`,
  `Permissions-Policy` and COOP, from `frontend/security-headers.conf`. It is a
  separate file because nginx does not inherit `add_header` into a location
  that sets one of its own, so it is included once per level.
- **The schema browsers** (`/api/schema/`, `swagger-ui`, `redoc`) enumerate the
  whole API and are mounted only when `DEBUG` is on, or `SCHEMA_PUBLIC=True`.
- **The container** runs as an unprivileged user, and neither Postgres nor
  Django publishes a port to the host — the frontend reaches the API over the
  compose network.
- **The service worker** never caches `/api/`, so no generated answer or
  session value is left in a shared browser's cache.

Two Django deploy-check warnings are left standing on purpose, both opt-in
because getting them wrong is worse than not having them yet:
`SECURE_SSL_REDIRECT` loops forever if the proxy in front does not pass
`X-Forwarded-Proto`, and `SECURE_HSTS_SECONDS` is remembered by browsers for
its full duration and cannot be withdrawn early. Turn them on once HTTPS is
confirmed, ramping HSTS up rather than starting at a year. With both set,
`manage.py check --deploy` reports no security warnings.

### Conversation memory

Prompt, Explainer and Document AI start each new message with only the context
you explicitly choose. **Reply** targets an answer and its earlier reply chain;
**Remember** includes a selected message in future questions in that chat.
Remembering an answer also includes its question and reply context. Unselected,
unrelated exchanges are not sent automatically.

Messages and remembered selections live in `localStorage` per chat. Reloading
restores them, and **Clear chat** removes the browser copy. The browser keeps the
latest 60 messages plus remembered exchanges and their context. Document AI also
scopes memory to the listed documents and upload timestamps: replacing or
removing a document cannot replay answers from another source set. Requests
search only the IDs currently listed on the page. Signing out clears browser chats.

**Memory & history** (`/memory`) lets you review messages, change remembered
selections, forget context, or clear browser chats. It also provides **Delete all
saved history**, which scrubs this API key's saved prompt, response and context
text, including batch results, and clears chats in the current browser. Usage
counts, token totals and cost records remain intact. Remembered selections are
local to this browser and chat; they are not global instructions for other tools.

Sidebar history entries open `/history/:id`, with full saved prompts and formatted
replies, including Markdown tables, code and JSON. Each entry has **Reply** and
**Delete saved chat** actions. Replies are saved as new exchanges, with a bounded
snapshot of the context actually used. Replies from history use saved text; use
Document AI to search current uploaded documents. The history API scopes list,
detail, reply and deletion requests to the active API key's fingerprint.

Apply the new history fields with `cd backend && python manage.py migrate` when
updating an existing installation.

Clearing a task, changing its conversation context, or leaving the page invalidates
pending results. A late response cannot restore a cleared thread or replace the
result of a newer task.

`ai_service.normalize_conversation` decides what is replayed: `user` and
`assistant` turns only, the most recent 20 of them, trimmed from the oldest end
to a 24,000-character budget. Without that cap a thread left open all afternoon
would multiply the token bill on every turn.

### Tool context

Each text endpoint identifies its tool in the system instruction through
`ai_service.tool_context.tool_instruction`. Current form choices and source
content take precedence over earlier turns. Rewriting follows the selected goal,
proofreading leaves correct text unchanged, and Document AI is instructed to
answer only from the current passages, cite their actual document IDs, and say
when the passages do not provide enough information. Source text stays in user
messages rather than being copied into a system instruction. Batch items use the
same tool instructions as individual requests.

### Output formats

A tool can ask for its answer as Markdown, plain text, a table, JSON or CSV.
The choice travels in the request body rather than the session, because it
belongs to the job: JSON from the data tools and Markdown from the writers, in
the same sitting. `ai_service.OUTPUT_FORMAT_DIRECTIVES` holds what each one
means to a model, an unknown value simply adds no directive, and the result
panel uses the choice to decide the download's extension and whether to render
Markdown or show the text verbatim.

### Prompt templates

Every text tool's input panel has a template library, scoped to that tool and
kept in `localStorage`. Export writes the library out as JSON and import merges
one back in, which is how a set of prompts moves between people — or between
your own machines — without the app needing accounts to keep them under. The
library survives signing out; conversations do not.

### Batch runs

The Batch Runner takes a tool and many inputs — pasted lines, blocks separated
by a blank line, or one file per item — and runs them a few at a time, with a
per-item status table, a stop button, retry-failed, and CSV or JSON export.

There is no batch endpoint: each item is an ordinary request to the ordinary
tool, so a batch costs exactly what doing it by hand would and nothing new can
go wrong server-side. Items carry `X-Nevatal-Batch: 1`, which keeps them out of
the history sidebar while still counting towards usage — fifty rows of
"translate line 37" would bury the work someone actually wants to find again.

### Usage, cost and keys

Every generation records what it ran on and what it consumed, on the
`ChatRecord` row it already wrote: `model`, `tokens_in`, `tokens_out` and
`cost`. Token counts are the provider's own, read from the reply.

`cost` is this app's estimate, computed from the provider's published prices —
so it is a real number for OpenRouter, whose catalogue carries them, and null
for a provider that publishes none. A blank is better than a guess on a spend
screen. `GET /api/v1/usage/` aggregates it per model, per tool, per day and per
key, alongside the provider's own balance where it exposes one (OpenRouter's
`GET /key`), which is the figure a spending alert should really trust.

A session can hold up to five keys. They live encrypted in an httpOnly cookie,
exactly as the single key does — a list, given the same treatment — so keeping a
spare does not weaken the first, and the browser only ever sees them masked.
`nevatal_api_key` stays the active key, which is what every view already reads,
so nothing downstream knows that slots exist.

| Endpoint | Does |
| --- | --- |
| `GET /api/v1/keys/` | the session's keys, masked |
| `POST /api/v1/keys/` | check a key with its provider, then keep it |
| `POST /api/v1/keys/switch/` | generate with a different one from now on |
| `POST /api/v1/keys/rotate/` | move to the next one |
| `DELETE /api/v1/keys/<n>/` | forget one |

Rotation is client-driven: a request refused with 429 (rate limited) or 402 (out
of credit) rotates to the next key and is retried once, in one axios
interceptor. Key-management and validation calls are exempt — rotating during a
key check would report a bad key as accepted on a session that had quietly moved
to a different one.

### Data analysis

The Data Analysis tool profiles an uploaded CSV with pandas, sends the model
that profile and the first fifteen rows, and asks it for insights and for a list
of charts worth drawing — as *specifications* naming real columns
(`{type, x, y, agg}`), not as data.

The backend then computes each chart over the whole file. That division matters:
a model that has seen fifteen rows would produce numbers that look right, and a
chart is exactly where that is least acceptable. Charts use the validated
categorical palette in fixed slot order, ship direct value labels and a table
view, and are drawn as inline SVG with no charting dependency.

### Installing it as an app

`public/manifest.webmanifest` and `public/sw.js` make the workspace installable
on a phone or desktop, with the sidebar becoming a drawer below `md`. The worker
caches the fingerprinted `/assets/` and the app shell, and **never** `/api/` —
those responses carry the session and answers generated with someone's key, and
a cache in front of them could hand one person's generation to the next person
on a shared device. `nginx.conf` marks `sw.js` and the manifest `no-cache`, so a
stale worker cannot pin an old shell.

### Model selection

Providers differ in how much choice they offer. OpenRouter routes to hundreds
of models and publishes the whole catalogue, so a session on an OpenRouter key
gets a model picker in the top bar; an OpenAI or Gemini key has no catalogue to
read and stays on this app's default model for that provider.

1. `GET /api/v1/models/` resolves the provider from the session's key — not
   from what the browser claims — and, for OpenRouter, reads
   `https://openrouter.ai/api/v1/models`. That endpoint is public: a key pays
   for generation, not for reading the catalogue, so the full list is available
   to any valid session.
2. Each entry is trimmed to what a picker needs — id, name, context length,
   price, modality — which turns a 700KB response into about 90KB, and prices
   are converted from the per-token figures OpenRouter quotes ("0.00000015") to
   dollars per million tokens (0.15). The result is cached in-process for ten
   minutes.
3. The browser keeps the chosen id in `localStorage` under `activeModel` and
   sends it as `X-AI-Model` with every request. Each view passes it on to
   `generate_response`, and an absent or unusable header means the provider's
   default, so a session that never picked anything is unaffected. A model id
   is not a credential and does not travel the encrypted path the API key does.
4. The picker drops a stored id when the catalogue it just read does not
   contain it, so a key swapped for another provider's cannot leave a stale
   model on every request. A catalogue that could not be read is left alone —
   a provider outage should not discard the choice.

An empty list is a valid answer and the frontend shows no picker for it; a
provider that could not be reached answers 502 instead, because "no models to
choose from" and "no answer" are different things.

### Backend layout

The Django apps are grouped by AI use case, and every app's URLs are mounted
under `/api/v1/`:

| App | Owns |
| --- | --- |
| `core` | API key session and key slots, history, usage and cost, the model catalogue, open-ended prompting (`prompt`, `explainer`) |
| `grammar_function` | Text work: writer, rewriter, proofreader, summarizer, translator, sentiment, copywriting, email, social post, idea generator, data formatter |
| `document_function` | Files and media: PDF/CSV extraction, Document AI (RAG), CSV data analysis, meeting summary, image generation |
| `ai_service` | Provider clients (Gemini, OpenAI, OpenRouter) |
| `rag_service` | The persisted RAG store |

### Document AI storage

Uploads are indexed once and kept on disk, one numbered folder per file, under
`MEDIA_ROOT` (`backend/media/`):

```
media/rag/<api-key-fingerprint>/
├── 1/
│   ├── index.pkl     chunks + embeddings for the first upload
│   ├── meta.json     source name, chunk count, created_at
│   └── report.pdf    the upload itself
├── 2/
└── 3/
```

Chat rebuilds a FAISS index from those pkl files and searches every document
belonging to the API key, so answering costs one embedding call for the
question rather than re-embedding every chunk. `GET /api/v1/rag-documents/`
lists them and `DELETE /api/v1/rag-documents/<n>/` removes one.

The media directory holds real data — the deployed stack mounts it as the
`media_data` volume, and the dev stack keeps it in `backend/media/` through the
bind mount.

### Deployment

`docker-compose.prod.yml` is generated by [`deploy.sh`](./deploy.sh), which the
GitHub Actions workflow copies to the server and runs. To deploy by hand:

```bash
cd ~/nevatal_app
IMAGE_TAG=<git-sha> ./deploy.sh   # omit IMAGE_TAG to use the one in .env
```

It reads `DOCKER_USERNAME` and `IMAGE_TAG` from `.env` in that directory, pulls
the tagged images with retries, and restarts the stack.

## Disclaimer

Nevatal is an independent, personal open-source software project developed in Indonesia, documented as technical articles, case studies, and educational resources. All Nevatal projects are strictly personal projects and are not affiliated with any commercial entity. It operates on a 100% free, non-profit basis (MIT licensed) and takes zero commercial profit. Any marketing, search engine optimization (SEO), and social media outreach conducted for this project is undertaken purely for educational and experimental purposes to study and observe the effectiveness of organic distribution.

Nevatal is not affiliated with, sponsored by, or endorsed by any external corporate entities, commercial companies, or medical EMR (Electronic Medical Records) software platforms sharing a similar name, nor does it use their logos or branding. Any similarity in name is pure coincidence, as the name was originally sourced from an automated business name generator for hackathon projects and personal developer experiments.
