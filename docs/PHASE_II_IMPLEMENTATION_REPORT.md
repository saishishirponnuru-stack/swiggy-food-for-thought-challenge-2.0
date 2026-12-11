# Phase II implementation report

Verified 3 December 2026, Asia/Kolkata. The private Svelte 5/SvelteKit 3 application now has a coherent food-commerce experience backed by the retained local PostgreSQL/Auth/Realtime system. **http://127.0.0.1:5173/** runs the production adapter-node build. This is a fictional competition prototype, not an approved campus service or certified production release.

The supplied [Phase II brief](./PHASE_II_SPEC.md) and [original master](./MASTER_SPEC.md) governed the work. [Acceptance](./PHASE_II_ACCEPTANCE.md) identifies COMPLETE, PARTIAL, MISSING and EXTERNAL_DEPENDENCY scope; it does not declare the entire original master complete.

## Before and after

| Area | Audited starting behavior | Delivered behavior |
|---|---|---|
| Identity and food | Generic letter icon, small illustrated menu | Original collection-pin/bowl/cutlery identity; 48 distinct locally served dish photos; 48 regular foods and four labelled scenario foods |
| Discovery/home | Thin catalogue-led landing | Photo-led commerce shell, value foods, real active/recent orders, rewards, categories, aliases/typos/recents, diet/price/hour filters |
| Cart | Repeated ADD and disconnected quantity feedback | Shared steppers, optimistic serialized deltas, authoritative revision fencing, tab/reload reconciliation, recovery of unconfirmed requests |
| Food configuration | Fixed portions | Registered required/optional choices, correct default/large prices, additional minutes/ingredient units, exact cart/order/job snapshots |
| QuickPick | ₹1,000 request rejected by browser max; server clamped budget | Matching ₹1–1,000 range, authoritative time, actual feasible offers and distinct honest empty reasons |
| Budget | Limited pairs | Ranked affordable singles and coherent pairs/triples; whole combination added atomically |
| Together | Copied URL could fail code-only input; invalid stale dates | Separate copy code/link, shared parser, legacy codes, server business-time options, private statuses, closure/expiry and serialized admission |
| Drops | Sparse empty state | Real upcoming/available/sold-out/paused/cancelled states, authoritative remaining admission, explicit reminders |
| Rewards | No auditable consumer reward wallet | Proposed funded campaign, explicit one-time welcome claim, private ledger, reservation hold, signed redemption, collected-only earn and reversal |
| Checkout/orders | Functional plain status view | Guided actual bill/window/benefit flow, interrupted-response same-order recovery, task-aware timeline, private live updates, full-screen pickup, receipt/reorder |
| Merchant/kitchen | Functional baseline; old history could hide active work | Active work union recent history, due/station/state filters, full menu metadata/choices, POS search/options/receipt, actual stock/capacity/issues |
| Campus/analysis | Basic aggregate/configuration/analytical views | Audited breaks/hours/days/counter/capacity/roles, commitment guards, actual event queue traces and distributions, explicit reward economics/sensitivity |
| Demo/MCP | Clock plus fixture | Ten explicit scenario recipes, four additive dishes and genuine Drop preparation; official SDK fixture retained with honest live-access state |

## Defects and their causes

| Issue | Root cause and resolution | Verification |
|---|---|---|
| Morning QuickPick failure | Browser maximum and server clamp disagreed with reported budget. Raised matching bounded range, used business clock/default configurations and actual admission; clear per-cause feedback. Opening alone was not the proven cause. | 08:21 rollback replay and browser: 60 minutes/₹1,000 feasible; short break/Sunday rejected |
| Invitation copy/date failure | Full URL fed a code-only path; manually stale date could conflict with demo time. Shared parser accepts exact code/link; valid times come from server. | Independent clipboard accounts, legacy SQL, invalid/closed/elapsed expiry |
| Group join during closure | Unlocked lookup could admit using a pre-closure snapshot. Lookup now locks the group and re-evaluates after closure commits. | Independent Auth join held behind SQL-coordinated closure transaction |
| Inconsistent quantities | Independent local controls lacked a canonical mutation sequence. Added request-keyed serialized queue, shared context, revisions and actor fencing. | Rapid deltas, routes, two tabs, clear, Auth concurrency |
| Interrupted cart/navigation | Request outcome could be unknown at document teardown; older GET/navigation snapshots could overwrite newer acknowledgement. Actor-scoped recovery replays original UUID; current canonical revision fences stale reads. | Forced two dropped POSTs, reload, exact one-delta result |
| Interrupted checkout | Client discarded original nonce after unknown result. Persist original payload/request and reconcile the same reservation; known validation failures clear recovery. | Commit then drop response, retry returns exactly the original order |
| Configuration inventory/release | Multiple variants of one item need one aggregate stock event; per-variant ledger conflict could mis-release. Canonical quote and aggregate ingredient units preserve exact conservation. | Tampering/unknown choices, variant/aggregate cap, cancel/expiry SQL |
| Partial meal add | Separate component requests could partly commit. One transactional combination mutation validates every component. | SQL unavailable-component rollback plus browser whole-pair add |
| Budget triples absent | Global diversity limit consumed before triples. Apply diversity within each group size. | New unit regression and browser singles/pairs/triples |
| Hidden recent notifications/activity | Rewound demo dates sorted newly received data behind future fixtures. Add actual recorded timestamps while retaining business dates; sort receipt chronology. | Rollback notification/clock test and live journey |
| QuickPick rate exhaustion | Internal offer checks consumed public limits and rates followed rewindable time. Rate-limit only the authenticated public boundary using real time; strict pickup limit retained. | Repeated QuickPick SQL and original pickup/security suite |
| Missing active operational work | A bounded old history query also bounded current tickets. Fetch active work separately and union recent history; label history limits. | Role screenshots, actual kitchen journey |
| Stale live status/racing refresh | Connected transport alone did not prove refreshed state; overlapping refreshes could regress snapshots. Serialize/coalesce authorized refetches, mark Live only after successful refresh, retain offline snapshot status. | Offline/paused/reconnect and independent Ready notification/display |
| Schedule edits invalidating orders | Partner settings lacked campus-equivalent commitment guard. Reject reductions over future active/committed work; serialize capacity/batch admission. | Rollback protected-schedule/cancelled-batch checks |
| Visual/accessibility defects | Fixed detail image height, unnamed account icon, narrow strip overflow and dark-board status contrast. Intrinsic crop, accessible names, wrapping strip and lighter status resolve them. | Eight widths, axe, inspected phone/detail/board captures |
| Camera starts too early | Decoder could run before video DOM mount. Await mount before decoding; denied-camera/manual path remains available. | Browser denial/fallback; physical decoding remains unverified |

No failures were hidden by deleting/skipping the original meaningful tests or bypassing authorization. Deliberate UI copy/response-shape assertions were updated while ownership, peer-privacy, signing, stock and pickup assertions remain.

## Database and compatibility

**32 applied migrations: 11 retained Phase I + 21 additive Phase II.** The exact ordered list is in [runtime evidence](./qa/phase-ii/runtime.json). New migrations cover discovery/invitations; configured commerce and catalogue; reward accounts/campaign/ledger; operations/notifications/reminders; additive scenarios; batch/counter/import/role guards; default-choice discovery; SQL hygiene; real activity/rate time; operational visibility and schedule guards; cart revisions; group closure serialization.

Original migration files remain intact. Generated public types were refreshed from the actual local schema. Existing invitation codes and historical order snapshots remain valid. Existing null Drop release means immediate release; an initially changed default was corrected by a later additive compatibility migration. Cart checkout clear updates the row and advances revision instead of deleting revision history.

Vendor locking, ownership/tenant/RLS, protected walk-in allocations, minute-level capacity, continuous task intervals, integer paise, signed simulated payment, digest-only pickup and single-use handover remain authoritative. New rewards and configurations share those transaction boundaries. Browser recovery storage cannot authorize or determine a price.

[Preservation proof](./qa/phase-ii/preservation.json) compares primary IDs decoded read-only from the pre-Phase-II private recovery checkpoint. All **64 original orders, 11 Auth users and 11 migration records** remain. At the checkpoint comparison there were 285 orders, 23 accounts and 52 active consumer foods because real tests add clearly fictional data. Original data was not erased to get a clean demonstration. This proves retained identifiers, not that every mutable field stayed frozen during authorized commerce tests. Environment bytes are unchanged; payment signing secret matches the database. The named database volume remains. No reset or volume deletion occurred.

## Assets and design

[Design system](./DESIGN_SYSTEM.md) covers original identity, tokens, type, layouts, motion and copy. [Asset provenance](./ASSET_PROVENANCE.md) retains generation prompts, local originals, hashes/dimensions, and 480/960 WebP sizes for all 48 dishes. Images depict fictional food examples, not actual ANITS canteen photography. Fonts/icons remain locally served with their licenses. No official Swiggy logo, remote food hotlink or arbitrary image upload is used.

The final visual review inspected full-page home/cart/POS/kitchen/pickup/display/control/Twin/economics captures and all eleven [viewport images](./qa/phase-ii/viewports/). Reviewed alignment, text/crops, spacing, density, navigation and empty states. Long catalogues and POS lists remain scrollable; search/categories reduce their working set. The menu is not a fabricated ratings/discount feed.

## Verification and measurements

**25 unit/contract + 36 original DB + 29 Phase II rollback DB + seven independent authenticated concurrency + 32 browser cases pass.** Typecheck: zero errors/warnings. ESLint and production build pass. Local Supabase security/performance advisors and SQL lint report empty warning-or-higher findings; npm audit reports zero known vulnerabilities. [QA](./PHASE_II_QA.md) links raw commands, screenshots and exact scope.

Eight student widths (360/390/430/768/1024/1280/1440/1920) and nine operational/analysis routes pass automated WCAG A/AA axe checks, with no browser page exceptions. Additional phone/desktop viewport checks pass overflow checks. This is not a screen-reader or every-state accessibility certification.

Final unthrottled loopback Chromium medians: anonymous/student LCP **204/192 ms**, TTFB **21.7/42.2 ms**, search **167.9/168.3 ms**, CLS **0.000347/0.000414**. Home JavaScript transfer observed **62,052 bytes**, images **945,392 bytes** within the two-second lazy-load window. Three fresh contexts per role, desktop 1440×900, production preview 4173. These are small local lab samples, not field Web Vitals or Lighthouse scores. The separate optimization before/after samples show mixed timing movement; no general speedup or controlled Phase I comparison is claimed.

## Local handoff and accounts

[README](../README.md) documents safe resume commands. Existing dependencies and Docker were reused. The final adapter-node app listens on **127.0.0.1:5173**. Health returns status ok, database true, mode private-demo. API and PostgreSQL bind only **127.0.0.1:56321/56322** on campus_private_local; the named database volume is retained. Auth, REST and Realtime remain container-internal behind Kong. Studio, Storage and mail are intentionally excluded. Expiry and Drop-reminder jobs are active.

All eight primary accounts signed in and passed verified-user lookup. Student and kitchen private Realtime subscriptions reached SUBSCRIBED; the browser journey separately checks live order/display updates. All passwords: **CampusDemo!2026**.

| Account | Role / route |
|---|---|
| student@campus.test | Student / |
| student2@campus.test | Independent student / |
| manager@campus.test | Partner /partner/orders |
| kitchen@campus.test | Kitchen /kitchen |
| pickup@campus.test | Handover /pickup-terminal |
| display@campus.test | Restricted public-token board /display |
| admin@campus.test | Campus /control |
| operator@campus.test | Explicit scenario/business clock /demo |

Dedicated phase2a, phase2b and phase2-concurrency accounts use the same fictional password for isolated QA; retained original-suite QA identities are not walkthrough roles. Never use real credentials or student records.

## Owner demonstration and manual checks

Use separate private browser profiles for simultaneous roles. Open the URL manually: the interactive browser bridge is unavailable; headless Chromium verifies the application independently.

1. Operator: prepare the clearly labelled breakfast or Drop scenario in /demo, review its explicit date/time and confirm. No reset is required.
2. Student: inspect food photography on phone/desktop, search a familiar dish, configure a portion, rapidly change quantities and navigate to cart. Check the same quantity and bill.
3. Run feasible QuickPick, a shorter infeasible break and affordable Budget combinations. With student2, join the exact copied Together code and link; each student retains a separate bill/order.
4. Explicitly claim proposed rewards, reserve a real offered window and simulate payment once. A separate cancellable order demonstrates exact reward/inventory restoration before preparation.
5. Kitchen: accept the real ticket, move the operator clock only into its booked preparation interval, start/complete all tasks and mark Ready. Observe student notification/tracking and the separate display token.
6. Student: open full-screen pass. Pickup: validate the private code, inspect items and explicitly confirm collection. Show duplicate rejection. Camera denial/manual fallback is already automated; successful physical scanning is an outstanding device check.
7. Manager: demonstrate real POS and receipt, menu metadata, reasoned stock adjustment/history, protected capacity and issue review. Campus admin: inspect aggregate-only controls and review/confirm a permitted configuration change.
8. Twin: run identical seeds, compare actual queue/wait/unserved outcomes, change assumptions and export. Economics: vary funding/capture; show downside and GOV distinct from profit.
9. Beyond Campus: show the independent fixture and truthful live-access-unavailable state. Do not describe fixture data as provider results.
10. Owner-only follow-up: screen-reader/local-language usability, physical camera/PWA installation, trusted multi-device setup and real field study after permission. Review every configuration before a demonstration.

The configured counter is currently **QA collection counter**, propagated consistently to checkout/tracking/pickup/board/map. Automatic approval review rejected restoring Counter A with the reason **blocked by policy**. The attempted write was not retried through another route. A visible Windows browser launch was also rejected as blocked by policy; no visible tab was opened.

## Remaining work and external dependencies

Partial: scenario recipes guide genuine backend role actions rather than automatically manufacturing a complete busy queue/group/ready journey. Registered local image selection works; arbitrary Storage uploads do not. Physical camera success, OS PWA installation, real device/LAN behavior, WSL, screen readers, localized copy and sustained production load are unverified.

Not implemented: partial refunds/substitutions, alternate friend pickup, multiple memberships, multi-vendor cart, optional polls/events/meal passes, persisted calibrated forecasts/Twin history, production POS/payment/settlement and live OAuth lifecycle. These remain explicit implementation gaps/future scope.

External: authorized live Swiggy MCP/Student Rewards, actual campus menu/map/brand approval, merchant economics/holding-policy validation, primary research and pilot approval. No real transaction, public deployment, repository push, external message or fabricated field result occurred. Competition readiness requires owner review and the relevant external evidence.