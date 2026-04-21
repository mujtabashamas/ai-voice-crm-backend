# AI Voice CRM Backend

A production-shaped Node.js backend for an AI-driven operations CRM: outbound voice calls handled by an OpenAI realtime agent, SMS and email follow-up queues, RAG over a document knowledge base, Google Calendar appointment booking, and structured call-outcome analytics.

This repo is a sanitized sample of a system originally built for a solar lead-setting workflow. Brand, phone numbers, and client-specific identifiers have been replaced with reserved-for-fiction placeholders (area code 202, exchange 555). The architecture and code are unchanged.

---

## What it does

A lead enters the system (CSV import, form, or webhook). The backend:

1. Validates and normalizes the phone number (E.164), rejecting 555-exchange test numbers at the validator.
2. Enqueues an outbound call. When the call fires, an OpenAI realtime agent ("Sarah") runs a scripted lead-qualification conversation with live RAG tool calls against the knowledge base for product / pricing questions.
3. Persists a full call transcript + structured outcome (qualified / not interested / callback requested / appointment booked).
4. If an appointment is booked, syncs to the configured Google Calendar.
5. Drops the lead into an email + SMS follow-up sequence with per-channel queues, delayed sends, retry backoff, and dead-letter handling.
6. All channel sends (voice, SMS, email) are idempotent on the queue-item ID so retries never double-dial or double-send.

The agent persona, scripts, and objection-handling flows live in `src/config/scripts.js` so they can be tuned without touching agent glue code.

---

## Stack

- **Runtime:** Node.js 18+ (ESM via Express 5)
- **HTTP:** Express + Helmet + Morgan
- **DB:** Postgres via Supabase (`@supabase/supabase-js`) — with raw `pg` for migrations
- **LLM:** OpenAI (Realtime API for voice, Responses API + Vector Stores for RAG)
- **Voice:** Twilio Media Streams (WebSocket bridge to OpenAI Realtime)
- **SMS:** Twilio Messaging
- **Email:** Resend
- **Calendar:** Google Calendar API
- **Doc ingestion:** `pdf-parse` → OpenAI file upload → vector store
- **Tests:** Jest

---

## Repo layout

```
.
├── src/
│   ├── app.js                     # Express entry
│   ├── config/
│   │   ├── index.js               # Env loader with defaults + getEnv guard
│   │   └── scripts.js             # All agent prompts, SMS/email templates
│   ├── controllers/               # Request handlers (HTTP + Twilio webhooks)
│   ├── routes/                    # Express route definitions
│   ├── services/                  # Domain logic
│   │   ├── voice.service.js       # Outbound calls, normalize/validate E.164
│   │   ├── sms.service.js         # Twilio SMS send + log
│   │   ├── email-sequence.service.js   # Multi-step email follow-up
│   │   ├── scheduler.service.js   # Queue consumer + cadence logic
│   │   ├── queue.service.js       # Enqueue/dequeue/retry primitives
│   │   ├── lead.service.js        # Lead CRUD + dedup
│   │   ├── context.service.js     # Prior-call context + RAG assembly
│   │   └── knowledge-base.service.js   # Vector store CRUD
│   ├── tools/
│   │   └── definitions.js         # OpenAI function-calling tool schemas
│   ├── middleware/                # auth, error handler, request id
│   ├── lib/                       # Supabase admin client, etc.
│   └── utils/
├── tests/                         # Jest unit + service tests (9 suites)
├── migrations/                    # SQL migrations for Supabase
├── scripts/                       # Ops scripts (seed, vector ingest, cleanup)
├── config/
│   └── twilio-numbers.json        # Local-presence outbound number pool
├── docs/                          # Setup guides, testing guide, bug post-mortems
└── .env.example
```

---

## Tests

8 Jest suites, 77 tests, covering the service layer (voice normalization + validation, SMS, email-sequence state machine, scheduler error isolation, RAG context assembly, lead dedup, config, agent scripts). Every LLM / HTTP / DB dependency is mocked at the service boundary — tests run offline without credentials. 4 tests for a legacy `withRetry` helper are marked `.skip` pending a refactor.

```bash
pnpm install
pnpm test
```

Watch a single suite:

```bash
pnpm test -- tests/voice.service.test.js
```

Coverage targets service files specifically:

```bash
pnpm test -- --coverage --collectCoverageFrom='src/services/**/*.js'
```

---

## Engineering discipline (what to look for in the code)

**Validation at boundaries** — `src/services/voice.service.js:37-94` normalizes any formatting of a US number to E.164, rejects malformed input, and rejects the 555 test exchange. Every outbound action validates before it fires.

**Idempotency on every outbound mutation** — `src/services/queue.service.js` assigns a queue-item ID; the voice / SMS / email workers use that ID as the Twilio / Resend idempotency key so a retry cannot produce a duplicate side effect.

**Retry with backoff, dead letter after N attempts** — `scheduler.service.js` honours `QUEUE_MAX_ATTEMPTS` and `QUEUE_RETRY_DELAY` from env. Terminal failures move to a `failed` state, not silent drops.

**Structured logging with request IDs** — Morgan for HTTP, custom prefix tags (`[STATE]`, `[TOOL]`, `[QUEUE]`) for agent steps, timestamp + delta-ms format. See `docs/CALL_ANALYSIS_REPORT.md` for a worked example of the log stream from a real (anonymized) call.

**Tool-calling with JSON schema** — `src/tools/definitions.js` defines every tool the agent can call (RAG search, book appointment, log outcome, transfer to human). The agent can only act through these schemas; free-form side effects are not possible.

**Agent scripts separated from agent code** — prompts, SMS templates, and email HTML live in `src/config/scripts.js`. Swapping vertical (solar → property management → HVAC) means editing one file, not rewriting the agent.

---

## Running locally

1. Copy `.env.example` → `.env` and fill in:
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`, `OPENAI_VECTOR_STORE_ID` (create via `scripts/create-vector-store.js`)
   - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`
   - `RESEND_API_KEY`
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`
2. Run migrations: `node scripts/run-migration-supabase.js`
3. Seed a test user: `node scripts/seed-admin-user.js`
4. Start the server: `pnpm dev`
5. Expose via a tunnel (ngrok / cloudflared) so Twilio webhooks can reach it. See `docs/TWILIO_WEBHOOK_SETUP.md` for webhook URLs and TwiML handler routes.

---

## Notes on this sample

- **Secrets:** No real credentials are present in this repo or its git history. `.env.example` ships with empty values.
- **Phone numbers:** All numbers use area code 202 + exchange 555 (the `555-01xx` block reserved by NANP for fictional use). The validator at `src/services/voice.service.js:85` explicitly rejects `555`-prefixed numbers as test input.
- **Agent persona:** "Sarah" is a generic first name; agent scripts reference a fictional "Acme Solar" brand.
- **Scope:** This is a reference implementation, not a product. It demonstrates architecture and engineering patterns — queue design, idempotency, agent/tool separation, observability — applicable across operations-automation verticals (real estate, property management, field services, solar, HVAC, home services).

---

## License

ISC.
