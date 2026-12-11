# Phase II local environment restoration

Verified **2 December 2026, 22:40 Asia/Kolkata**. Scope: restore the existing Phase I runtime for Product Audit and Refinement. No application feature, design, schema or dependency version was changed.

## Runtime status

| Service | Verified status | Local access |
| --- | --- | --- |
| Docker Desktop / Linux engine | Installed; engine already running, version 29.5.3 | No administrator intervention required |
| PostgreSQL | Healthy; SQL connection succeeds | `127.0.0.1:56322` |
| Kong / Supabase API | Healthy | `http://127.0.0.1:56321` |
| PostgREST | Running; catalogue and membership reads succeed | Through the local gateway; container-only port 3000 |
| Supabase Auth | Healthy; health HTTP 200; all eight documented accounts sign in and pass verified-user lookup | Through the local gateway; container-only port 9999 |
| Supabase Realtime | Healthy; private student and vendor subscriptions reach SUBSCRIBED; app orders screen shows Live updates | Through the local gateway; container-only port 4000 |
| Expiry scheduler | Existing `campus-demo-expiry` job remains active | Internal PostgreSQL job |
| SvelteKit / Vite | Running; homepage and health endpoint HTTP 200 | **http://127.0.0.1:5173/** |
| Studio, Storage, mail and other auxiliary containers | Intentionally excluded by the existing project startup script | Not required for this local version |

Published project ports are bound to **127.0.0.1 only**. The retained `campus_private_local` network has loopback default binding and IPv6 disabled. PostgreSQL retains the existing named `supabase_db_SwiggyCampus` volume. No firewall, tunnel, LAN exposure or remote Supabase connection was configured.

## Actions and preservation checks

Read README, AGENTS, package manifest, status, implementation report and existing startup/configuration helpers. Docker was already operational, so launching Docker Desktop was unnecessary. Used the existing `npm.cmd run db:start` command; it restarted only this project's Auth/REST/Realtime dependencies and retained the same five container IDs. Started the documented development server with a strict port:

```powershell
npm.cmd run dev -- --port 5173 --strictPort
```

Working dependencies were reused. No install, seed, reset, migration application or commerce test was run. The startup helper's generated credentials matched the originals; the original environment file was retained byte-for-byte. The payment signing secret matches the database secret. Lockfile, Supabase configuration and every migration file retain their pre-start hashes.

Before/after retained counts: **11 Auth users**, **11 memberships**, **63 orders**, **11 menu records**, **125 stock-ledger entries**, **11 applied migrations**. Eight accounts are the documented demo roles; the other retained records were not removed. Existing container IDs, database volume and network were preserved. Routine verification created and signed out only its own authentication sessions; no orders, cart, stock, settings or simulated business time were changed.

## Application smoke verification

- Health endpoint: `{"status":"ok","database":true,"mode":"private-demo"}`.
- Catalogue: real database read succeeds, eight active consumer dishes rendered and hydrated.
- Existing Playwright Chromium exercised the homepage, actual login form, HttpOnly session, orders/private Realtime and logout. No browser page errors. No purchase/order mutation.
- [Private homepage capture](./qa/phase2-home.png) and [machine-readable startup evidence](./qa/phase2-startup.json) are retained.
- Full Phase I unit/database/e2e suites were not rerun: restoration uses non-commerce smoke checks to preserve retained demo data. Their historical results remain in [QA](./QA.md).

## Accounts and routes

All eight accounts were verified with **`CampusDemo!2026`**. Use independent browser contexts for simultaneous roles.

| Email | Role | Route |
| --- | --- | --- |
| `student@campus.test` | Student | `/` |
| `student2@campus.test` | Independent student | `/` |
| `manager@campus.test` | Manager | `/partner/orders` |
| `kitchen@campus.test` | Kitchen | `/kitchen` |
| `pickup@campus.test` | Pickup | `/pickup-terminal` |
| `display@campus.test` | Display | `/display` |
| `admin@campus.test` | Campus admin | `/control` |
| `operator@campus.test` | Demo operator | `/demo` |

The retained simulated business clock was not altered. After-hours or closed-window messages may reflect its current value; only the restricted operator should adjust it intentionally during an audit.

## Remaining errors / browser opening

No application or required-service startup errors remain. An initial smoke assertion expected the login invitation immediately after logout, but the existing application correctly redirects to home. The smoke check was corrected to navigate back to profile; it then passed. No application change was needed.

The interactive browser host is unavailable: `open_browser_page` failed, and the Computer Use browser entry point reported **“The browser access host is unavailable.”** Automatic approval review also rejected launching the default Windows browser with **“blocked by policy.”** Therefore a user-visible tab was **not** opened. Open **http://127.0.0.1:5173/** directly. Automated Chromium rendering and login verification succeeded independently of that UI bridge. No administrator or manual Windows configuration requirement was found.

Existing product/access gaps, including approved live Swiggy access and campus validation, remain as recorded in [status](./STATUS.md); this restoration does not claim to resolve them.

## Stop safely

The app is intentionally left running for Phase II. Stop its dev terminal with Ctrl+C. Run `npm.cmd run db:stop` only when you want to stop this project's Supabase services; it preserves database data. Do not use reset or volume-removal commands for ordinary startup.
