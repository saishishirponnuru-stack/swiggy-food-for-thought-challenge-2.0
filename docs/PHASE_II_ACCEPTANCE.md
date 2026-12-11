# Phase II acceptance

3 December 2026, Asia/Kolkata. Evaluated against [the supplied brief](./PHASE_II_SPEC.md). COMPLETE means implemented and verified within this private local scope, not production certification.

| Gate | Status | Evidence / boundary |
|---|---|---|
| Original identity and student shell | COMPLETE | Original pin/bowl/cutlery mark, SVG/PNG brand pack, responsive navigation; [design system](./DESIGN_SYSTEM.md), [screens](./qa/phase-ii/viewports/) |
| Realistic local food imagery | COMPLETE | 48 distinct AI-created dish images in 480/960 WebP, inspected/decoded; [provenance](./ASSET_PROVENANCE.md). Illustrative, not real canteen photos. |
| Expanded fictional catalogue | COMPLETE | 48 regular foods in six categories, plus four labelled additive scenario foods; server prices/options/hours/stations/ingredients |
| Shared quantities, cart and configurations | COMPLETE | Actor-scoped optimistic queue, canonical revisions, lost-response replay, cross-tab reconciliation, exact option snapshots; SQL/browser/concurrency checks |
| Homepage, discovery and search | COMPLETE | Real active/recent orders, value foods, category/diet/price/hour filters, aliases/typos/recents; eight-width image/axe checks |
| BreakSync and QuickPick | COMPLETE | Genuine admission engine, server clock, feasible 08:21 replay, distinct closed/short/stock/budget explanations |
| Budget Builder | COMPLETE | Ranked singles/pairs/triples, bounded coherent categories, canonical prices, atomic combination add |
| Together | COMPLETE | Copied code/link, legacy 16-hex compatibility, business-time options, private counts/own-order status, closure/expiry/leave and serialized closure/join |
| Drops | COMPLETE | Actual batches/remaining admission, release/pause/cancel/stock/capacity, private opt-in reminders; unspecified-release compatibility retained |
| Proposed Student Rewards | COMPLETE | Explicit funded welcome claim, private append-only ledger, reservation hold, signed debit, collected-only earning, expiry/refund/disposal reversal, manager terms. Simulated credits only. |
| Checkout, tracking and pickup pass | COMPLETE | Integer-paise bill, original-nonce recovery, timeline, private live updates/notifications, full-screen pass, receipt/reorder |
| Account and campus guide | COMPLETE | Favourites/preferences/history/recents, private notifications/read state, schematic collection guide and configured counter; layout explicitly unverified |
| Partner, kitchen, POS and display | COMPLETE | Configured jobs/gates, due/state/station filters, stock history/capacity snapshot, scoped issues, menu editor/CSV, receipt, single-use handover and stale-safe board |
| Campus Control | COMPLETE | Scoped aggregates, breaks/hours/days/holidays/counter/capacity, reviewed audited edits, protected commitments and restricted role changes |
| Twin and economics | COMPLETE | Chronological deterministic worker, real event traces/distributions, computed assumptions/export, presets/speed, rewards funding/capture sensitivity. Uncalibrated assumptions. |
| Repeatable operator scenarios | PARTIAL | Ten explicit recipes, four isolated additive foods, audited top-up and real Drop. Busy/group/preparation recipes require actual independent-role actions; one-click end-to-end queue/group generation absent. |
| MCP fixture and truthful status | COMPLETE | Official SDK initialize/list/call and real read-only fixture browser flow; no fake live result |
| Authorized live Swiggy / actual campus data | EXTERNAL_DEPENDENCY | Approved OAuth/session, official rewards integration, actual menu/map/identity and field research unavailable |
| Camera / physical devices / installation | PARTIAL | Denial/manual fallback and PWA privacy/registration verified; physical decoding, OS installation and real-device operation unverified |
| Responsive, keyboard, motion and automated accessibility | COMPLETE | Eight student widths and nine operational/analysis screens pass axe; eleven additional viewport captures have no overflow/exceptions. Screen-reader/user review unverified. |
| Security, preservation and regression | COMPLETE | Original meaningful tests retained, additive migrations, original identifiers retained, environment unchanged, no client private secrets; [QA](./PHASE_II_QA.md) |
| Performance review | COMPLETE | Actual optimization before/after and final lab capture; no reconstructed Phase I baseline or general speedup claim |
| Local runtime | COMPLETE | Production 5173, health/home/Auth/catalogue/Realtime, five services verified. Interactive visible browser host unavailable. |
| Public deployment / real commerce | NOT_APPLICABLE | Prohibited; none performed |

## Mandatory journey coverage

The brief lists 43 behaviors, not 43 independent test functions. The suite has 32 browser cases. This maps behaviors to assertions, with deeper SQL/unit invariants. [Browser transcript](./qa/phase-ii/browser.txt), [summary](./qa/phase-ii/verification-summary.json).

| Brief cases | Actual coverage |
|---|---|
| 1–2 homepage/photos | phase-ii.spec.ts: eight widths, image decode, axe and overflow |
| 3 search/category | Aliases, typo, category, budget/diet constraints; original touch discovery |
| 4–7 steppers, route sync, rapid deltas, cart bar | Exact quantities after navigation/reload/second tab/clear; pending-response replay |
| 8 configured food into cart/order | Large portion actual bill/order; SQL tamper/options/ingredient conservation |
| 9–10 QuickPick feasible/infeasible | Actual 08:21 ₹1,000/60-minute result, short break and closed Sunday |
| 11–12 budget singles/combinations | Singles/pairs/triples and atomic pair add; unit coherence/diversity |
| 13–16 Together create/code/link/invalid/expired | Independent clipboard accounts, owner closure, invalid code and elapsed expiry; SQL time boundaries/concurrent closure |
| 17–18 active/sold-out/cancelled Drop | Actual reservation/cancel/counts; cancellation preserves an existing order |
| 19–20 rewards/reversal | Claim, bill, signed payment, cancellation ledger; Auth races and SQL earning/expiry |
| 21 exactly one checkout | Configured double click and lost committed-response retry; signed-payment SQL idempotency |
| 22–27 kitchen/live/student/display/private pickup/duplicate | core.spec.ts independent student/kitchen/display/pickup journey, jobs, live state/token, full-screen pass and duplicate refusal |
| 28 wrong role/account | Protected routes, outsider order refusal, original RLS/tenant/role negatives |
| 29–30 POS/receipt | Real admission/signed cash attestation, token, receipt food/tender/private code |
| 31–32 availability/stock | Actual authorized UI changes/restoration; CSV atomicity and inventory ledger |
| 33 campus settings | Review/confirm/audit/propagation/restore; SQL protected schedule/roles |
| 34 deterministic Twin | Same-input worker rerun/result tables; unit deterministic events/conservation |
| 35 economics | Double volume changes GOV correctly; reset restores; unit arithmetic/funding/sensitivity |
| 36 fixture/honest live status | Actual fixture search, SDK contract tests |
| 37–39 mobile/cart/motion/keyboard | Combined private-session journey plus original accessibility cases |
| 40 denied camera | Permission denial and visible manual credential fallback |
| 41 offline/stale/reconnect | Initialized snapshot, offline advance, paused board and reconnect |
| 42 logout clears private cache | Private session key/pass/checkout cleanup; PWA private-cache test |
| 43 restored authenticated state | Reload/session persistence, canonical cart recovery, cross-tab state |

## Remaining implementation scope

MISSING: arbitrary image upload/Storage (registered local asset selection works), partial refunds, student-approved substitutions, alternate friend pickup, multi-membership switching, multi-vendor cart, optional polls/events/meal passes, persisted calibrated forecasting/Twin history, production payment/POS/settlement/OAuth lifecycle. These are implementation gaps or future scope, not credential blockers.

No known failing tested feature remains at the final recorded gate. This does not certify every state, localized copy, assistive technology or sustained production load. The valid configured collection label remains **QA collection counter**: automatic approval review rejected restoring Counter A as blocked by policy. No bypass was attempted. [Owner checklist and dependencies](./PHASE_II_IMPLEMENTATION_REPORT.md).