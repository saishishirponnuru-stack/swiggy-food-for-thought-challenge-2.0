# Phase II verification

Verified 3 December 2026, Asia/Kolkata. The following checks were actually executed against the private local stack. [Phase I QA](./QA.md) and [startup-only restoration](./PHASE_II_ENVIRONMENT.md) remain historical records, not substitutes for these results.

## Environment and preservation

Windows, Node 24.16.0, npm 11.13.0, Docker Engine 29.5.3, Supabase CLI 3.5.0, Svelte 5.59.2, SvelteKit 3.4.1, Vite 8.4.0, adapter-node 6.0.6 and TypeScript 6.0.3. Existing compatible dependencies were reused. No installation, stack substitution, cloud link, reset, volume deletion, publication or real payment occurred in Phase II.

A private custom-format recovery dump preceded migrations. Read-only decoding and identifier comparison proves all original **64 orders, 11 Auth accounts and 11 migration records** remain. All eleven original migration files are retained; 21 additive migrations bring the applied count to 32. The environment is byte-for-byte unchanged, and its payment secret matches the database. The named database volume and loopback bindings remain. [Preservation proof](./qa/phase-ii/preservation.json), [runtime](./qa/phase-ii/runtime.json).

Commerce tests add real fictional QA orders/accounts/ledger events. Original DB fixtures remain labelled inactive; new rollback cases leave no fixture data. Dedicated Auth concurrency accounts avoid replacing the eight walkthrough roles. This is not a pristine database or immutable-current-stock claim. Counter configuration remains QA collection counter after the blocked restoration described below.

## Executed commands and results

| Check | Actual result | Transcript |
|---|---|---|
| npm.cmd run check | 0 errors, 0 warnings | [check](./qa/phase-ii/check.txt) |
| npm.cmd run lint | Pass | [lint](./qa/phase-ii/lint.txt) |
| npm.cmd run build | Pass, adapter-node | [build](./qa/phase-ii/build.txt) |
| npm.cmd run test | 25 unit/contract pass | [unit](./qa/phase-ii/unit.txt) |
| npm.cmd run test:db | 36 original DB pass | [original DB](./qa/phase-ii/original-db.txt) |
| npm.cmd run test:db:phase2 | 29 rollback DB pass, 0 fail | [Phase II DB](./qa/phase-ii/phase-ii-db.txt) |
| npm.cmd run test:db:concurrency | Seven real Auth/HTTP concurrency checks pass | [observed summary](./qa/phase-ii/verification-summary.json), [source](../scripts/test-phase-ii-concurrency.ts) |
| TEST_URL=loopback4173, npm.cmd run test:e2e | 32 browser pass, 0 failed, 0 skipped | [browser](./qa/phase-ii/browser.txt) |
| npm.cmd run db:types | Regenerated from actual local schema; following check clean | [generated types](../src/lib/database.types.ts) |
| npm audit --json | Zero known vulnerabilities | [audit](./qa/phase-ii/npm-audit.json) |
| Supabase issues --type security --severity warning --fail-on warning | Empty findings, local target | [security](./qa/phase-ii/security-advisor.txt) |
| Supabase issues --type performance --severity warning --fail-on warning | Empty findings, local target | [performance advisor](./qa/phase-ii/performance-advisor.txt) |
| Supabase db lint --schema public,private,extensions --level warning --fail-on warning | Empty findings | [SQL lint](./qa/phase-ii/sql-lint.txt) |
| Final actual 5173 browser smoke | Home/login/HttpOnly session/catalogue/private live orders/logout pass; no page exceptions | [smoke](./qa/phase-ii/final-browser-5173.json) |

The local UTF-8 verification wrapper invokes the same installed CLIs and records exit codes. Older database transcripts include PowerShell NativeCommandError formatting around a normal stderr progress/color warning; their explicit final pass counts and exit observations govern. NO_COLOR/FORCE_COLOR warnings are terminal formatting notices. No application failure is dismissed as a formatting warning.

## What those checks establish

Original tests retain final-item stock races, ownership/RLS/tenant scope, protected resources, preparation intervals/gates, signed payment and duplicate callbacks, expiry/refunds, rotating/private/single-use pickup, token uniqueness, CSV atomicity and ledger conservation.

New rollback checks cover price/option tampering, exact ingredient consumption/release, variants/aggregate quantity, mutation UUID replay/mismatch, atomic combinations, welcome uniqueness, reward holds/redemption/collected-only earning/refund/expiry/disposal, QuickPick before opening/closed/short break/default choices, group code/time/privacy/expiry, scoped campaigns/roles/settings, batch cancellation preserving commitments, scenario nonce replay, public rate accounting, real-timestamp notification visibility, actual capacity/stock/issues, schedule guards and cart revision/checkout-clear monotonicity. They set valid existing memberships under the authenticated database role to test database behavior, not the Auth gateway.

The independent suite separately signs in through actual local Auth and races HTTP RPC requests: eight cart deltas; six identical-nonce replays; four welcome claims; competing reward reservations; duplicate HMAC-signed payment; cancellation reversal; and invitation join during an uncommitted closure. The last test coordinates a SQL closure row lock while the independently authenticated join must wait, then fail after commit. No authorization bypass exists in application code.

Browser cases use real page controls and backend state. They include original multi-role checkout→kitchen→Ready→display→private pickup, wrong-account/role access, double use, exact clipboard code/link, expired invitations, actual Drop states, reward refund, configured food, double-click checkout, lost committed reservation response, unconfirmed cart reload/same UUID, cross-tab quantities, scoped UI configuration/stock/menu/issues, POS receipt, deterministic worker rerun, economics volume/reset, MCP fixture, private-cache/logout, camera denial and offline reconnect. [All 43 requested behaviors mapped](./PHASE_II_ACCEPTANCE.md).

## Defects resolved and test corrections

[Implementation report](./PHASE_II_IMPLEMENTATION_REPORT.md) gives root cause, fix and verification for each significant defect: budget clamp/HTML bound, code/link parser and business time, cart race/recovery/revisions, atomic combinations, configuration ledger aggregation, reward conservation, Budget diversity, active-history visibility, real receipt/rate timestamps, schedule/batch guards, invitation closure lock, coalesced Live refresh, mobile crop/overflow/accessibility and camera mount timing.

Earlier runs deliberately remain distinguishable from the final passing gate. Failures exposed application issues and were fixed. A navigation test initially reloaded before reaching cart; it now waits for URL. A close-invitation assertion initially read before closure navigation completed; it now waits for the owner URL. The explicit elapsed-expiry test initially tried a read-only group action through the write-action HTTP allowlist; the server correctly rejected it. The test now creates through UI at a known operator time and advances past the actual one-hour lifetime. No allowlist or privacy restriction was loosened.

## Responsive, visual and accessibility evidence

Final student widths: **360, 390, 430, 768, 1024, 1280, 1440, 1920**. Each checks actual image loading, document overflow and axe WCAG 2 A/AA plus 2.1 AA violations (zero). Nine operational/analysis routes—POS, menu, kitchen, pickup, display, control, Twin, economics and demo—also report zero axe violations and page exceptions in tested states.

[Verified captures](./qa/phase-ii/verified/) include configured cart/order, full-screen pass, feasible/closed QuickPick, budget meal, joined invitation, rewards/refund, available/sold-out/cancelled Drop, actual stock/capacity/issues, roles and eight-width home. The final agent visually inspected full-page home/cart/POS/kitchen/pickup/display/control/Twin/economics and all eleven [viewport screenshots](./qa/phase-ii/viewports/) at native phone/desktop size. [Viewport checks](./qa/phase-ii/viewports/inspection.json) report HTTP 200, no overflow and no page errors.

Reviewed actual spacing/type/alignment/crops, button/navigation consistency, density and empty states. Original unnamed account control, excessive detail crop, narrow-strip overflow and board-status contrast findings were corrected. This is not a manual screen-reader, every-state, localization or OS accessibility certification.

## Performance

[Before](./qa/phase-ii/performance-before.json) and [after](./qa/phase-ii/performance-after.json) are a specific Phase II root-loading optimization: remove a redundant cart query and parallelize independent loads. They are not reconstructed Phase I captures. Same 48-food catalogue, desktop Chromium 1440×900, production loopback4173, no throttling, fresh context per navigation, three runs per anonymous/student role, normal lazy loading and two-second resource window.

| Median | Anonymous before → after | Student before → after |
|---|---|---|
| TTFB ms | 23.0 → 26.2 | 112.4 → 97.8 |
| DOMContentLoaded ms | 61.0 → 180.7 | 372.3 → 411.3 |
| LCP ms | 240 → 224 | 408 → 448 |
| Search ms including 150ms debounce | 165.2 → 167.4 | 167.0 → 165.7 |

The mixed results do not establish a general speedup. JavaScript grew 61,742→61,844 bytes at that step; image transfer remained 945,392 bytes. Small local samples are noisy and are not a Lighthouse score or field Web Vitals.

[Final capture](./qa/phase-ii/performance-final.json) is a separate final-build cohort with 52 active consumer foods, not a controlled pair with the earlier 48-food captures. Three fresh runs per role: anonymous/student median LCP **204/192ms**, TTFB **21.7/42.2ms**, DOMContentLoaded **61.4/81.0ms**, search **167.9/168.3ms**, CLS **0.000347/0.000414**. Observed home JS **62,052 bytes**, images **945,392 bytes**, total transfer **1,175,389/1,179,429 bytes** within the two-second window. Final sampling overlapped a local typecheck initially; no production capacity or speedup inference is drawn.

## Security review and runtime

Local advisors report no warning/critical findings, and warning-level SQL lint is empty. The final client-build scan examined 60 text files and found neither the service-role key nor payment signing secret. This supplements, rather than replaces, role/RLS/tenant/payment/pickup/replay tests. No security certification is claimed.

All eight primary accounts pass actual Auth and verified-user lookup. Student/vendor private topics subscribe successfully; real multi-context browser journeys verify invalidation/refetch behavior. API/DB bind only 127.0.0.1:56321/56322, with IPv6 disabled for the dedicated network. App binds 127.0.0.1:5173. PostgreSQL, Kong, Auth and Realtime are healthy. REST has no Docker healthcheck but serves successful actual reads. Expiry and Drop-reminder cron jobs are active. Studio/Storage/mail are intentionally excluded.

## Explicit limits and blocked actions

The interactive browser host is unavailable. The owner authorized real local Playwright Chromium fallback. A visible Windows browser launch was separately rejected by automatic approval review as **blocked by policy**; no bypass was attempted and no visible tab is claimed.

Automatic approval review also rejected restoring the test counter label to Counter A as **blocked by policy**. The valid **QA collection counter** setting remains consistently propagated. No retry through another write path was attempted.

Physical camera decoding, physical multi-device/LAN operation, OS PWA installation, WSL, assistive-technology/local-language usability and sustained load remain unverified. Actual campus menu/map/identity, food-safety holding policy, institutional pilot permission, authorized live Swiggy MCP/Student Rewards and primary field measurements require external validation. Scenario recipes are guided real operations; automatic end-to-end scenario generation and other implementation gaps are listed in [acceptance](./PHASE_II_ACCEPTANCE.md). All prices/payments/stock/rewards/schedules and analytical assumptions remain fictional. No public release or real commerce occurred.