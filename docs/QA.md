# Verification record

**Historical Phase I record.** Current product changes, full regression, security/performance/visual evidence and remaining limits are in [Phase II QA](./PHASE_II_QA.md). Phase II verified 25 unit, 36 original DB, 29 new rollback DB, seven authenticated concurrency and 32 browser cases. This historical record is retained, not presented as the latest counts.

For the later Phase II startup-only checks, preservation evidence and interactive browser-host limitation, see the [environment restoration record](./PHASE_II_ENVIRONMENT.md). The full-suite results below belong to Phase I implementation verification.

Verified locally on **2 December 2026 (Asia/Kolkata)**. This is a private, fictional competition prototype. These results establish the tested local flows; they do not certify production readiness, campus approval, food safety or payment compliance.

## Environment and commands

Windows PowerShell, Node 24.16.0, npm 11.13.0, Docker Desktop/Docker Engine 29.5.3, Supabase CLI 3.5.0. Exact frontend dependencies are pinned in the lockfile: Svelte 5.59.2, SvelteKit 3.4.1, adapter-node 6.0.6, Vite 8.4.0 and TypeScript 6.0.3. Chromium is the Playwright-managed browser. Tests used the real local PostgreSQL/Auth/Realtime stack and the production adapter-node build at `http://127.0.0.1:5173`.

| Executed command/check | Actual outcome |
| --- | --- |
| `npm.cmd ci` | Clean install succeeded; 0 reported vulnerabilities |
| `npm.cmd run check` | 0 errors, 0 warnings |
| `npm.cmd run lint` | Passed |
| `npm.cmd run test` | 18 passed, 4 test files |
| `npm.cmd run db:migrate` | All 11 migrations applied locally |
| `npm.cmd run test:db` | 36 passed, 0 failed |
| `npm.cmd run build` | Production adapter-node build passed |
| `npm.cmd run test:e2e` | 14 Chromium cases passed in 38.4 seconds on the final database revision |
| `npm.cmd audit --omit=dev --json` | 0 reported vulnerabilities |
| `npx.cmd supabase issues --type security --severity warning --fail-on warning` | Completed; no warning/critical findings |
| `npx.cmd supabase issues --type performance --severity warning --fail-on warning` | Completed; no warning/critical findings |
| `GET /api/health` | HTTP 200, `status=ok`, database true, private-demo mode |
| Guarded local reset, migrations, seed | Exercised after backing up the dedicated fictional DB; the then-current 35-case DB suite passed from fresh state. The subsequent token migration and final 36-case suite passed too. |
| Reset without the required explicit flag | Correctly refused; expected negative result |

Raw retained command output is in [qa/](./qa/), with machine-readable scope/counts in [verification.json](./qa/verification.json). PowerShell may wrap native CLI progress on stderr as `NativeCommandError`; the advisor result payloads report complete checks and empty findings. No remote project was linked. Initial failed builds/tests were fixed; the table records the successful final runs, not every exploratory command.

## What the suites establish

**Database integration (36 cases):** authenticated RPCs and direct REST/RLS attempts; independent students racing for the final item and constrained resources; no oversell or digital use of protected walk-in stock/capacity; inventory ledger conservation; actor-scoped idempotency; stale-price refusal; signed simulated payment outcomes and duplicate callbacks; expiry/reclaim/background cleanup; paid cancellation/refund; preparation interval and all-jobs-before-ready gates; pass rotation, duplicate redemption, wrong-vendor, expiry and hold-policy refusal; disposal without restocking prepared food; group privacy/expiry and separate orders; drop caps/cancellation; atomic CSV authorization; safe capacity reduction; composite cross-campus foreign keys; public display projection and token uniqueness. Service-role access is used to prepare/assert fixtures, while operational assertions use ordinary authenticated identities. It is not an authorization bypass in the application.

**Unit/contract (18 cases):** integer-paise display; dependency/resource prechecks and walk-in protection; bounded category-diverse budget pairs; simulator reproducibility and demand conservation, zero demand, no stock, closed station, overload/carryover and ample capacity; economics; CSV validation; official MCP SDK initialize/list/call fixture handshake and refusal of mutation/missing authorized access.

**Browser (14 cases):** responsive discovery/search and no-match recovery; keyboard skip link/reduced motion; phone-viewport touch filtering; simulated camera denial/manual fallback; independent student/kitchen/display/pickup sessions completing checkout-to-handover with private Realtime updates and duplicate rejection; pass cache clearing on sign-out; informational/merchant routes; favourites/preferences/QuickPick/budget; separate Together accounts; scheduled Drops and cancellation; worker Twin/economics/campus aggregates; offline board becoming safely stale and reconnecting; cash-attested POS receipt; reviewed menu CSV import; production PWA manifest, icons, actual worker registration and cache privacy assertions.

The suites deliberately share the same commerce RPC and state transitions as the app. They use the restricted operator's simulated business clock so real preparation intervals can be exercised quickly; Auth session expiry remains real time.

## Visual, accessibility and performance evidence

Home screenshots were captured at 360, 390, 768 and 1440 CSS pixels. The phone and desktop images were visually inspected; encoding, layout and hydration defects found during development were corrected. Browser assertions found no horizontal body overflow at those widths. [Phone](./qa/screenshots/home-390.png), [desktop](./qa/screenshots/home-1440.png), [touch interaction](./qa/screenshots/touch-390.png), [ready order](./qa/screenshots/order-ready.png), [safe display](./qa/screenshots/token-board.png) and [Twin](./qa/screenshots/twin.png) are private evidence.

Axe found **0 violations** on the tested home page (WCAG A/AA tags through 2.2) and the tested Beyond Campus state. [Home axe output](./qa/axe-home.json) is retained. This is not a complete WCAG audit of all roles, dialogs and states. Keyboard/reduced-motion and touch assertions are additional checks, not a substitute for assistive-technology testing.

[Browser timing and resource entries](./qa/browser-performance.json) record one unthrottled local production navigation, with the exact derived figures in [verification.json](./qa/verification.json). They measure this machine and run only. Operational/scanner/Twin code is route-loaded; the service worker precaches static art/fonts/icons and caches immutable JavaScript on demand. Authenticated HTML, API responses and pickup credentials are absent from the worker cache. No Lighthouse score, field Core Web Vitals, throughput capacity or slow-device performance claim is made.

## Defects found and resolved

- Dependency/API incompatibilities and initial dependency audit findings: upgraded to the verified compatible stable stack; clean install now succeeds.
- Windows reserved port ranges and CLI container binding behavior: dedicated ports and guarded loopback recreation, preserving only this project's volumes and Kong assets. Auth/REST/Realtime restart after rebind.
- PL/pgSQL identifier ambiguity and incorrect packing-minute alias: corrected with regression coverage.
- Client-triggered unsigned payment confirmation: replaced with actor/order/outcome/tender-bound server HMAC; direct unsigned RPC rejected.
- Early preparation/readiness, expired prepared-food collection, pickup-code collisions and ambiguous public tokens: server gates, merchant hold policy, collision retry and vendor/day unique display token constraint.
- Simulator future-reservation shortcut: replaced by chronological events with shared draws and conserved outcomes.
- Unicode rendering, catalogue clicks before hydration, inappropriate staff shopping controls, display clock-skew staleness, and overly broad service-worker prefetch: corrected and rechecked in the browser.
- Test locator/task-loop races: corrected by scoping assertions and waiting for actual loaded tasks; no application authorization was weakened.

## Unverified and remaining work

- Firefox/WebKit, physical phones/tablets, real QR-camera scanning, OS install prompts, screen readers, full-route accessibility, throttled-network/low-end-device profiling, prolonged/load/soak testing and WSL setup were not exercised.
- Disconnect/reconnect is tested; no offline payment/redemption or offline authenticated-page reload is supported. No LAN/firewall/tunnel exposure was enabled. Trusted HTTPS and consent are required for a physical multi-device camera demo.
- No live Swiggy read-only call or OAuth callback/PKCE/session lifecycle has been tested or enabled. The SDK fixture is working; see [MCP setup](./MCP_SETUP.md) for exact status.
- Real campus menus, prices, staff/resources, breaks, map, operating policies and safe holding constraints need authorized validation. No surveys or measured queue/waste improvements exist. Research templates remain blank.
- The implemented menu uses fixed portions; variants/add-ons, partial refunds/substitution approval, alternate friend pickup, authorized image uploads, persistent Twin history, richer campus schedule/vendor/report/waste tools, and a calibrated forecast UI remain deferred. Single membership per local account; no multi-campus membership switching.
- The Twin's aggregate preparation model and demand assumptions are illustrative. The advisory forecast helper is not exposed as a calibrated product. Merchant aggregates are bounded to the latest 200 scoped orders and labelled accordingly.
- Real payments/settlement, tax-compliant invoices, production identity verification, approved retention/deletion procedures and a deployment security review are outside this local demo's verified scope. Production events/meal passes and POS integrations are future work.

## Reproduce and stop

Follow [README](../README.md) for exact setup, migration, seed and test commands. Run browser tests against a stable production build using the documented `TEST_URL` override if needed. The QA fixtures are fictional; inactive QA menu records and audit ledgers are retained intentionally. A guarded reset erases this dedicated demo only.

The demonstration server is left running intentionally at `http://127.0.0.1:5173`. Stop it with Ctrl+C in its server terminal; `npm.cmd run db:stop` stops this project's Supabase stack while preserving data. Unrelated containers were left untouched.
