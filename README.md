# Swiggy Campus — private competition concept

**Less waiting. More break.** A local Svelte 5 / SvelteKit 3 / Supabase application for fictional campus self-pickup, capacity-aware checkout, connected kitchen operations and single-use handover. This is an independently built competition prototype, not an official Swiggy product or an approved ANITS pilot. All menu, price, resource, break and sales data is fictional. Payments and refunds are simulated. Do not publish this repository, submit materials, collect real money, or link a remote Supabase project.

## Resume the existing local project (PowerShell)

Phase III is implemented and locally verified (6 December 2026). See [current status](./docs/STATUS.md), [Phase III report](./docs/PHASE_III_IMPLEMENTATION_REPORT.md), [Phase III QA evidence](./docs/PHASE_III_QA.md), [demo recording guide](./docs/DEMO_RECORDING_GUIDE.md) and [submission readiness](./docs/SUBMISSION_READINESS.md). The Phase I and Phase II reports/QA remain historical.

Reuse installed dependencies and the existing database. Start Docker Desktop's Linux engine if stopped, then:

```powershell
Set-Location <path-to-your-local-checkout>
npm.cmd run db:start
npm.cmd run db:migrate
npm.cmd run dev -- --port 5173 --strictPort
```

Open **http://127.0.0.1:5173/**; health is **http://127.0.0.1:5173/api/health**. No reinstall, seed or reset is needed for this initialized workspace. Do not launch another process if 5173 already serves this application. The final handoff leaves the production build running there; for production restart use `npm.cmd run build` followed by `npm.cmd start` with `PORT=5173` in the server terminal.

The eight accounts below remain valid. The canonical outlet is **Counter A**. For a repeatable walkthrough, start at [http://127.0.0.1:5173/demo/start](http://127.0.0.1:5173/demo/start) and follow the [demo recording guide](./docs/DEMO_RECORDING_GUIDE.md); the operator's demo-clock controls and scenario preparation are documented in the [walkthrough](./docs/DEMO_GUIDE.md). Existing fictional orders and QA history are retained.

## First setup for a new local database only

Prerequisites: Node **24 LTS**, npm, Docker Desktop with its Linux engine running, and enough disk space for Supabase images. Project dependencies are pinned in the npm lockfile. No global npm installation is required. The local setup uses API **56321**, PostgreSQL **56322**, app **5173**; the machine's default Supabase ports were reserved by Windows.

```powershell
Set-Location <path-to-your-local-checkout>
npm.cmd ci
npm.cmd run db:start
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run dev
```

Open **http://127.0.0.1:5173/**. The first screen is food discovery; sign in when ordering. Setup creates an ignored local `.env`, a cryptographically random demo-payment signing secret, and fictional Auth accounts. The seed is idempotent: it preserves existing orders and stock. On an already initialized database, apply new migrations before seeding.

`db:start` creates the dedicated `campus_private_local` network, starts only the required Supabase services and verifies loopback API readiness. With the installed CLI, Docker's documented network binding option was overridden by explicit container port bindings. The helper recreates only this project's two published containers with `127.0.0.1` bindings, preserving named volumes and gateway files, then reconnects its dependent services. It does not touch unrelated containers or alter the firewall. Initial image downloads require network access. Storage/Studio/mail services are not needed for the original local assets and are excluded.

If Docker cannot start, enable the installed Docker Desktop Linux engine and its required WSL 2/virtualization support through your normal system setup. No database-less fallback is substituted for commerce. Frontend code can be inspected, but authenticated ordering requires the actual local database. Do not replace the local URL with an existing cloud project.

## Fictional accounts

All use the seeded local demo password recorded in the private local environment record (not committed here), and are rejected by the application outside its dedicated local demo configuration.

| Email                  | Granted role           | Start              |
| ---------------------- | ---------------------- | ------------------ |
| `student@campus.test`  | Student                | `/`                |
| `student2@campus.test` | Independent student    | `/`                |
| `manager@campus.test`  | Outlet manager         | `/partner/orders`  |
| `kitchen@campus.test`  | Kitchen staff          | `/kitchen`         |
| `pickup@campus.test`   | Pickup operator        | `/pickup-terminal` |
| `display@campus.test`  | Restricted display     | `/display`         |
| `admin@campus.test`    | Campus aggregates      | `/control`         |
| `operator@campus.test` | Isolated demo operator | `/demo`            |

Use separate browser profiles/private contexts for simultaneous roles. Changing a frontend value cannot grant a role. No actual student IDs, Swiggy OTPs or payment credentials are used. This version seeds one explicitly granted membership per account.

## Demo business time

The real canteen-hours model is 9:00 am–5:30 pm on configured working days. To demonstrate after hours, sign in as the operator at `/demo` and set an example campus business time. It advances with real elapsed time; Auth session expiry continues to use real time. All signed-in screens show the simulated-time marker. Before starting preparation, advance only to the reserved preparation interval (typically a few minutes before collection); the database rejects starting too early. The operator clock can expire holds, so keep it within the dedicated fictional demo.

Integration tests use explicit December 2026 model dates and leave labelled inactive QA fixtures for audit. They must never be run on a real pilot database.

## Verify

```powershell
npm.cmd run check
npm.cmd run lint
npm.cmd run test
npm.cmd run test:db
npm.cmd run test:db:phase2
npm.cmd run test:db:concurrency
npx.cmd playwright install chromium
npm.cmd run test:e2e
npm.cmd run build
```

Browser tests expect a running app at 5173. For a stable production preview, build and use a separate terminal:

```powershell
$env:PORT = '4173'
npm.cmd start
```

Then, in the test terminal:

```powershell
$env:TEST_URL = 'http://127.0.0.1:4173'
npm.cmd run test:e2e
Remove-Item Env:TEST_URL
```

`npm start` always binds loopback and derives its same-origin setting from the selected port. Press **Ctrl+C** in that server terminal to stop it. Stop the dedicated Supabase stack with `npm.cmd run db:stop` (data preserved). No remote service is deployed.

WSL: install/use Node 24 and Docker integration in the chosen WSL distro, run `npm ci`, `npm run db:start`, `npm run db:migrate`, `npm run db:seed`, `npm run dev` from the same checkout. Use one OS environment for dependencies at a time; Windows and Linux native packages differ. WSL setup has not been exercised in this session.

## Reset and configuration

Reset is destructive to the dedicated fictional database and is deliberately not part of normal startup:

```powershell
# Only if you explicitly intend to erase this local demo's orders, accounts and stock:
node scripts/reset-demo.mjs --confirm-dedicated-local-demo
npm.cmd run db:start
npm.cmd run db:seed
```

The guard rejects linked projects, extra flags and any target other than the exact local URL/port/project. No remote reset is supported. The guarded reset was exercised after a local backup, and the migrations, fictional seed and database suite passed again from that fresh database. `db:start` reapplies the loopback binding correction after a reset and opts the CLI out of telemetry.

See [.env.example](./.env.example). Never commit `.env`. `SUPABASE_SERVICE_ROLE_KEY` is used only by local provisioning/tests; normal application requests use the authenticated user's client and RLS. To switch the wordmark to an independent neutral identity, add `NEUTRAL_IDENTITY=true` and restart the app. The production manifest follows that identity.

## What is implemented

Discovery/search, food detail, saved favourites, persistent cart, price acceptance, finite-capacity pickup offers, inventory holds, signed demo payments, cancellation/refunds, receipts/reorder/issues, kitchen task gating, protected walk-in POS, stock ledger, menu/CSV edits, safe capacity changes, scheduled drops, private groups/separate checkout, ready reminders, safe token board, QR/manual single-use pickup, campus schematic/aggregates, deterministic worker-based Twin, economics and research templates.

The live scheduler is conservative, minute-based and transactionally revalidated. The Twin uses a separate simplified chronological event model, with unserved demand and carryover counted. Neither is a calibrated claim of campus impact.

Phase II added locally served realistic food photography, 48 regular foods plus four scenario foods, server-validated portions/add-ons, canonical cart revisions and lost-response recovery, coherent Budget singles/pairs/triples, copied Together links/codes, funded simulated rewards, refined live operations and reviewed campus configuration. Phase III adds the one-click student demo entry, the authorized operator controller with repeatable working-day scenarios, and the private recording sequence. No real money is processed. See [implementation status](./docs/STATUS.md), [current verification and limits](./docs/PHASE_III_QA.md), [private demo guide](./docs/DEMO_GUIDE.md), [demo recording guide](./docs/DEMO_RECORDING_GUIDE.md), [submission readiness](./docs/SUBMISSION_READINESS.md), [architecture](./docs/ARCHITECTURE.md), [MCP access status](./docs/MCP_SETUP.md), [sources](./docs/SOURCES.md) and [research kit](./docs/research/fieldwork.md).

## Submission status

Prepared for the Swiggy Food for Thought Challenge 2.0 (submission deadline 22 December 2026, 11:59 pm IST): a business-case PDF of up to five slides plus an accessible prototype video walkthrough link. No public deployment, public upload, or submission has been performed from this repository. The prototype and materials must not be published or showcased publicly without prior approval from Swiggy. See [submission readiness](./docs/SUBMISSION_READINESS.md).

## Important limits

Authorized Swiggy OAuth access has not been provided or tested; only the separate MCP fixture is available. No real commerce, tax-compliant invoice, institutional verification, actual settlement, campus map, measured queue reduction or measured waste reduction is claimed. Multi-membership switching, alternate friend pickup, image uploads, localized language review, events/meal passes and production POS/payment integrations are not exposed. Real-device camera, trusted LAN HTTPS, physical multi-device testing and real campus research require further setup/permission. Read the QA record for the exact tested scope.
