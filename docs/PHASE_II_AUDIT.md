# Phase II audit — starting-state inventory

Recorded 3 December 2026, Asia/Kolkata. This is the **before** audit of the retained Phase I product, against the original [master specification](./MASTER_SPEC.md) and the owner's Phase II attachment. It remains a private, fictional competition concept. Later implementation results belong in the Phase II QA and implementation reports; this document must not be interpreted as a final completion claim.

## Method and evidence boundaries

Read the original master and Phase II attachment in full; inspected the route/server/component/CSS surface, schema and migration definitions, business-clock and commerce paths, existing tests and research/status/QA documents. Existing evidence records **18 unit/contract, 36 DB integration and 14 browser scenarios** from Phase I. These were not rerun by this audit: several mutate the business clock, stock, orders and accounts. The restoration evidence is separately dated and correctly describes startup smoke checks only.

Read-only SQL inspection found eight active consumer foods, eleven total menu records including inactive QA records, positive stock, unpaused preparation/packing/pickup stations, configured hours 09:00–17:30 and working days Monday–Saturday. Business time was advancing at approximately **3 December 08:46 Kolkata** during inspection. These are a snapshot, not fixed acceptance counts.

A read-only Playwright navigation attempt during the audit received `ERR_CONNECTION_REFUSED` at port 5173 while the main implementation session was managing startup. This is not evidence that the product UI itself is broken. Existing actual screenshots are in [Phase I captures](./qa/screenshots/) and [restoration homepage](./qa/phase2-home.png). New screenshots, responsive measurements and visual judgments must be recorded by the active Phase II browser run. No database reset, seed, volume deletion, feature mutation or remote call was performed by this audit.

Classification meanings: **COMPLETE** means the narrowly named starting-state capability exists with meaningful historical verification; **PARTIAL** means genuine functionality exists but Phase II depth is absent; **BROKEN** means a concrete defect is evidenced; **MISSING** means no implementation found; **EXTERNAL_DEPENDENCY** requires actual permission, evidence or authorized access; **NOT_APPLICABLE** is intentionally outside this local self-pickup demo.

## Route inventory

All routes are relative to `http://127.0.0.1:5173`. Server guards and RLS remain the authority; navigation visibility alone is not authorization.

| Route | Starting access / actual purpose | Before status |
|---|---|---|
| `/` | Public DB catalogue, illustrated hero, feature links, shared catalogue component | PARTIAL |
| `/explore` | Public catalogue; `?saved=1` filters an authenticated user's favourites | PARTIAL |
| `/search` | No separate route; only name-substring input inside catalogue | MISSING |
| `/vendor/campus-canteen` | Only accepted vendor slug; optional `?item=UUID` renders food detail plus menu | PARTIAL |
| `/vendor/[other]` | Explicit 404 | COMPLETE |
| `/food/quickpick` | Student; authoritative per-item offers filtered by budget/window | PARTIAL / input defect |
| `/food/budget` | Public bounded pairs; signed-in student add path | PARTIAL / non-atomic add |
| `/food/drops` | Student; unpaused future-ending batches and feasible slots | PARTIAL |
| `/cart` | Student server cart; quantity stepper, current-price totals | PARTIAL |
| `/checkout` | Student offers, price-change consent, optional compatible group window, atomic reservation | PARTIAL experience; core verified |
| `/orders` | Student own latest 100 orders, scoped Live invalidations | PARTIAL |
| `/orders/[id]` | Student owner only; real state, payment simulation, cancellation, pass, issue, reorder, print | PARTIAL experience; core verified |
| `/orders/[id]/pickup` | No standalone route; pass embedded in order detail | MISSING as dedicated presentation |
| `/together` | Student; manual datetime creation and hex-code join | BROKEN copy/paste flow; PARTIAL group feature |
| `/together/[code]` | Student group projection or explicit join; compatible checkout link | PARTIAL |
| `/profile` | Public sign-in invitation; signed-in preferences, ready notifications and role links | PARTIAL |
| `/login` | Local Supabase password login, demo disclosure | COMPLETE local-demo capability |
| `/campus` | Cited institution facts, clear fictional model boundaries, guide/provider links | PARTIAL presentation |
| `/campus/map` | Original static labelled schematic, expressly unmeasured | PARTIAL |
| `/beyond-campus` | Honest live-not-connected status; authenticated local MCP fixture search | PARTIAL; live EXTERNAL_DEPENDENCY |
| `/rewards` | No route, ledger, campaigns or redemption UI found | MISSING |
| `/partner/orders` | Manager/operator vendor-scoped active tickets, all-job gating, delay/disposition | PARTIAL |
| `/partner/pos` | Manager/operator local quantities, shared admission/tender/pass/print | PARTIAL |
| `/partner/menu` | Manager/operator price/active editing, atomic CSV preview/import of existing IDs | PARTIAL |
| `/partner/stock` | Manager/operator reasoned stock deltas | PARTIAL |
| `/partner/capacity` | Manager/operator station parallel/protected count and pause; safe reduction rejection | PARTIAL |
| `/partner/drops` | Manager/operator batch creation/pause and confirmed portions | PARTIAL |
| `/partner/business` | Manager/operator recorded GOV/collected/delay aggregates, issues, CSV | PARTIAL; bounded query defect |
| `/partner/settings` | Manager/operator hours/day/holidays/pause/holding policy | PARTIAL UX |
| `/partner/[unknown]` | Whitelist rejects unsupported section with 404 | COMPLETE |
| `/kitchen` | Manager/kitchen/operator; station-filtered tickets and actual job transitions | PARTIAL presentation |
| `/pickup-terminal` | Pickup/manager/operator; camera/manual credential lookup and explicit atomic handover | PARTIAL presentation; core verified |
| `/display` | Display/manager/operator; anonymous projection and monotonic stale hiding | COMPLETE core; PARTIAL visual depth |
| `/control` | Admin/operator aggregate counts only | PARTIAL |
| `/control/vendors`, `/control/schedule`, `/control/reports` | No routes or admin configuration workflows | MISSING |
| `/control/economics` | Manager/admin/operator editable local economics scenarios | PARTIAL |
| `/twin` | Manager/admin/operator worker simulation, timeline, three-model table, JSON export | PARTIAL |
| `/demo` | Operator only; explicit global fictional clock and links | PARTIAL |
| `/api/health` | Public DB-read health, 200/503, private-demo label | COMPLETE |
| `/api/cart` | Authenticated origin/body-checked POST, UUID and ±1 delta schema, cart RPC | COMPLETE primitive; PARTIAL synchronization contract |
| `/api/action` | Validated allowlist, origin/size and rate checks; server-signed demo payments | COMPLETE primitive; PARTIAL message handling |
| `/api/realtime` | Verified user, session token and narrowly selected private topic | COMPLETE existing order subscriptions |
| `/api/mcp-fixture` | Authenticated stateless official SDK POST; GET 405 | COMPLETE fixture scope |
| `/manifest.webmanifest` | Neutral/concept identity and local PNG icons | COMPLETE existing manifest |

Shared shell supplies a concept marker, current simulated time, role-aware top navigation, five-link mobile navigation and count-only floating cart. Catalogue, food detail, tickets, POS, menu import, drops, preferences and private realtime are handcrafted Svelte components. There is one global CSS file with responsive breakpoints and reduced-motion rules, but sparse reusable spacing/motion/elevation tokens and many inline styles.

## Before feature matrix

| Capability | Classification | Actual starting behavior / gap |
|---|---|---|
| Private local stack and pinned dependencies | COMPLETE | Existing Svelte 5/Kit 3/TypeScript/Supabase/Docker architecture; no stack replacement needed |
| Verified sessions and role/tenant isolation | COMPLETE | `getUser()`, DB memberships, scoped RPCs, RLS, fixed private search paths; historical negative tests |
| Atomic stock/capacity/payment/pickup core | COMPLETE | Vendor lock, authoritative offers/reservation, signed outcomes, expiry/refund, snapshots and single-use handover historically tested |
| New concept identity and role wordmarks | MISSING | Orange letter-C mark and text identity only |
| Appetizing realistic photography | MISSING | Original local flat SVG art with honest provenance |
| 40–60-dish catalogue | MISSING | Eight active consumer dishes; three inactive QA menu records are not catalogue expansion |
| Dynamic home availability, break context, collections, order again | PARTIAL | DB catalogue and preference-based QuickPick link; hero/modules otherwise static |
| Discovery/search | PARTIAL | Name substring, category, veg and price only; no aliases, typo tolerance, sorting, recent searches or availability/break filter |
| Shared quantities on food cards | BROKEN | Add posts delta, cards always render ADD; quantity exists only on cart page |
| Cart bar and header badge | PARTIAL | Floating count and generic View cart; no subtotal, live shared state or badge |
| Cart concurrency and cross-tab synchronization | PARTIAL | DB locks cart updates, but clients refresh whole load and lack ordered reconciliation/broadcast contract |
| Variants/customizations | MISSING | Item-only cart lines and immutable fixed-portion snapshots; no choices, rules or option inventory/prep effects |
| QuickPick feasibility | PARTIAL | Real scheduler offers, but restricted inputs and generic empty guidance; historical exact state not retained |
| Budget recommendations | PARTIAL | Up to six highest-total different-category pairs; no singles/triples, preference modes or capacity filtering |
| Atomic budget-combination add | BROKEN | Independent sequential calls can leave first component on second failure |
| Together invitation | BROKEN | Copy action copies URL but join expects hex code; whitespace rejected before server trim; stale manual dates expose raw error |
| Together privacy/separate checkout | COMPLETE narrow scope | Counts/preference only; join reserves nothing; independently admitted and paid orders |
| Together live membership/leave/host controls | MISSING | No group subscription or membership-change notice, no leave/host actions |
| Drops reservation integrity | COMPLETE narrow scope | Cap/stock/protected allocation/normal scheduler/cancellation tested |
| Drops lifecycle experience | PARTIAL | Unpaused, non-ended batch listing; no release time, remaining cap, reminder, sold-out/cancelled history UI |
| Simulated Campus Rewards ledger | MISSING | No rewards tables, RPC, campaigns, earning, spending or reversal found |
| Official Student Rewards integration | EXTERNAL_DEPENDENCY | Historical source is not API authorization or implemented membership |
| Guided checkout/tracking/fullscreen pass | PARTIAL | Working reservation/payment/order timeline/pass; plain receipt-like UI and no focused pass view |
| Notifications | PARTIAL | Opt-in ready only, profile list; no unread/read state or broader event set |
| Favourites/preferences/reorder | PARTIAL | Persistent favourites and break/reminder preferences; fixed portions, replacement-cart reorder, no dietary preference |
| Merchant management | PARTIAL | Existing operational controls are genuine; no full food create/editor/image/options/config workflow |
| Kitchen display | PARTIAL | Real jobs, station filter and transitions; uniform cards, no due/risk calculation views or customizable sound |
| Fast POS | PARTIAL | Real quantity/stock/admission/receipt; no search/categories/options/keyboard billing workflow |
| Pickup/anonymous display | PARTIAL | Strong existing credential model; operator errors are raw and camera success untested physically |
| Campus administration | PARTIAL | Aggregate-only page; no actual admin vendor/schedule/counter/role/issue configuration |
| Collection guide | PARTIAL | Static original schematic; actual verified floor plan is EXTERNAL_DEPENDENCY |
| Twin computation | COMPLETE narrow scope | Chronological worker, shared seeded draws, conservation/extreme tests, carryover/rejection reporting |
| Twin product depth | PARTIAL | Counts/process strip and table; no presets/speed control/distribution/queue evolution comparison or persisted scenarios |
| Economics | PARTIAL | Explicit computed assumptions and loss case; no rewards funding/merchant margin inputs or multi-scenario sensitivity views |
| Forecasting | PARTIAL | Pure sparse/7-day helper only; no calibrated live product |
| Research kit | COMPLETE templates | Neutral survey/interview, blank observations/results, analysis and evidence boundaries; actual fieldwork EXTERNAL_DEPENDENCY |
| Official MCP fixture | COMPLETE fixture | Official SDK handshake/list/read-only call and explicit provenance |
| Live MCP/OAuth lifecycle | EXTERNAL_DEPENDENCY | Approved access and callback registration missing; fixture is not live proof |
| Repeatable competition scenarios | MISSING depth | Only operator clock exists, not isolated reusable breakfast/rush/rewards/group/drop presets |
| Local PWA/cache privacy | COMPLETE existing scope | Manifest/worker/cache tests; real installation/device check remains unverified |
| Whole-product a11y/performance/visual coverage | PARTIAL | Representative historical captures/axe/local timing; not all routes/states/widths, devices or engines |
| Real payment, delivery/rider, public rollout | NOT_APPLICABLE | Explicitly forbidden/outside private self-pickup prototype |
| Events, meal passes, multi-vendor checkout, external POS | NOT_APPLICABLE for this phase's core | Future scope; no placeholder nav should imply availability |

## Concrete root causes and priorities

### P0 — preserve transaction and data boundaries

Do not solve visual gaps by replacing DB authority. Keep server prices, inventory/resource admission, actor-bound payment HMAC, unique idempotency, private digest-only pickup and all security regressions. Any new option/reward/cart schema needs additive migrations, reviewed compatibility and an ignored local recovery checkpoint. Existing orders/snapshots/accounts/migrations are retained, not regenerated.

### P1 — quantity, cart and coherent combination updates

[Catalogue](../src/lib/components/Catalogue.svelte) posts only `delta:1`, holds local busy/message strings and renders ADD unconditionally. [Food detail](../src/lib/components/FoodDetail.svelte) is another independent add path which navigates to cart. The [layout load](../src/routes/+layout.server.ts) returns only `cartCount`, so a card cannot display its canonical line quantity. The count bar can update after `refreshAll()`, but no shared quantity/line/price state exists. The large `.cart-feedback` block inserts into document flow after each success, causing the observed interruption. This is a missing interaction/state architecture, not a stock reservation defect.

Budget add loops over IDs, commits one POST at a time and has no transaction for the combination. A failure leaves a partial update. Remedy requires one canonical server cart contract and atomic multi-line mutation, serialized/ordered reconciliation, explicit option-line identity, accessible steppers and cross-tab refresh. Add must remain distinct from reservation.

### P1 — QuickPick: preserve accurate empty states, fix input and reason contract

[QuickPick load](../src/routes/food/quickpick/+page.server.ts) clamps every budget to ₹15–₹200 while the page input has `max=200`. Entering ₹1,000 makes the native browser form invalid, potentially preventing the selected 60-minute window from ever being submitted. Direct URLs silently change the stated budget to ₹200. The current generic empty text then cannot explain what was searched.

The main audit's rollback-only replay at **3 December 08:21 Kolkata**, against retained stock/resources, returned **09:10 and 09:15** offers within 60 minutes; a 09:10 admission succeeded inside rollback. Therefore opening at 09:00 **alone does not explain** the reported 60-minute empty result. The previous screen's exact request, time, stock, capacities and browser validity were not retained. Do not invent that historical root cause. Confirm the invalid ₹1,000 form path in browser, separate submitted values from defaults, and test before/after opening, close/closed days, stock and each capacity resource with isolated fixtures.

The authoritative offers primitive uses real rollback admission and a bounded nine-slot/24-hour search. QuickPick independently probes each item, filters by deadline, and discards all reasons. Return contextual clock/hours/earliest real alternative and explicit stock/outlet/station/collection constraints; do not fill an accurate empty result with fabricated availability.

### P1 — Together: distinguish code, URL and valid collection time

[Group generation](../supabase/migrations/20261201181658_campus_extensions.sql) already uses **eight cryptographic bytes → 16 uppercase hexadecimal characters**. The join pattern `[a-fA-F0-9]{16}` agrees for an exact code. A claim that these formats are inherently inconsistent would be incorrect.

The actual offered copy action in [group detail](../src/routes/together/[code]/+page.svelte) writes **`window.location.href`**, while the code-join field has `maxlength=16` and a hex-only pattern. Copying the offered invitation and pasting into that field supplies a URL, not a code. Padded codes also fail native validation before the action's `.trim().toUpperCase()` normalization can run. Use separate clearly labelled Copy code and Copy private link actions, a common normalizer which can accept the supported local link, compatible validation and preserved entropy. Never accept arbitrary cross-origin redirects.

For creation, the UI computes a Kolkata-local default from the current clock plus 30 minutes and permits unrestricted manual editing; the action blindly appends `:00+05:30`. DB correctly rejects slots outside **10–120 minutes from the advancing business clock**. A stale open form, operator clock change, manually invalid date or timezone confusion can therefore reach `GROUP_WINDOW_RANGE`. The exact historic input is unknown. The date conversion in the normal minute-resolution default is not by itself proof of an offset bug. Generate valid choices server-side and revalidate at submit. Test date boundaries and malformed/seconds-bearing values explicitly.

[RPC errors](../src/lib/server/api.ts) forward `problem.message` and Together actions surface it unchanged. Detail load only catches membership-required, so expired/invalid links become raw error pages. Introduce contextual centralized public messages while retaining private diagnostics. Group pages have no `Live` component and no group-membership trigger; joining on student B will not update A automatically. Add authorized invalidation, leave/host behavior and independent-account browser assertions without exposing peer orders/payments.

### P1 — mandatory missing product depth

Rewards and configurable products are absent end to end. A hub or balance label alone cannot satisfy either requirement. Rewards need auditable order/campaign-linked transactions, funding/eligibility/expiry limits, concurrency, negative-balance prevention, duplicate-event idempotency and cancellation/reversal policy. Options require merchant rules, canonical configured cart-line identity, DB price/preparation/inventory validation and immutable order/POS/kitchen snapshots. Historical fixed-portion records must remain readable.

### P2 — operational correctness and scope gaps

- [Operations loader](../src/lib/server/operations.ts) orders by `slot` **ascending** and takes 200. Business copy calls this the “latest 200”; after sufficient history it actually shows the earliest slots and can hide recent active orders. Separate active operational queue from explicitly bounded descending history and define the reporting window truthfully.
- [Merchant price input](../src/routes/partner/[section]/+page.svelte) uses `step=100` in paise. This rejects legitimate fractional-rupee prices despite integer-paise support. Use paise-appropriate validation.
- Capacity editing protects existing commitments in SQL but does not show committed versus remaining resource use. Stock edits require reasons but no ledger view is rendered. Menu import updates existing IDs only and restricts images to the SVG set; it is not a full menu-create/photo/options workflow.
- POS lacks search/category controls and configurable lines. Quantity buttons are still active while confirm is in flight; canonical confirmation/reset and rapid-entry behavior need tests. Keep one admission/stock model.
- Kitchen only highlights manually flagged delay, rather than derived due/at-risk work. Buttons rely on DB to reject early preparation. Preserve task and interval gates while making availability of actions understandable.
- Campus Control has aggregates and links, **no admin configuration mutations**. Schedules/counters/vendor/roles/issue review are implementation gaps, not credential blockers.
- Notifications only insert an opt-in ready message; no read state, unread count or group/drop/rewards activity exists. The notification table currently requires an order ID, so non-order events need an additive schema decision.
- Pickup errors flow through the same raw-message path. Successful physical-camera scanning remains unverified. Do not weaken the opaque token or readiness/ownership checks.

### P2 — Twin and business experience

Retain [chronological engine](../src/lib/simulation/engine.ts) and conservation tests; do not reintroduce future handover resource reservations. The worker receives only scenario inputs and cannot mutate commerce. Current visualization shows latest stage counts; it does not animate individual queues or display distributions/evolution. There is one selected scenario at a time and one comparison table, fixed playback rate, JSON export only, no presets or persistent runs. Multi-seed batches are exported but not summarized statistically in the UI.

[Twin table](../src/routes/twin/+page.svelte) formats `slotAdherence` and `utilization` with **zero decimal places**, rounding fractions to 0 or 1. Show a meaningful percent/precision. Inputs assume one aggregate preparation stage with packing included, one billing and pickup resource, uniform arrivals and protected one preparation resource; they do not model independently configurable station/menu/packing graphs. Disclose these limits and keep assumptions distinct from observations.

Economics is actually calculated and exposes downside contribution; preserve GOV/revenue/profit separation. Rewards funding, merchant contribution/margins and multi-scenario sensitivity are absent. The forecast helper has no live UI or field calibration. Blank research templates must remain blank until real authorized observations exist.

### P2 — presentation, discovery and assets

The static orange-C identity, SVG-only imagery, repetitive plain panel/large-heading pattern and eight-food catalogue explain the owner's visual concerns. Catalogue search matches only food names and category filters are a fixed four-value array. Availability label uses stock minus protected stock, without current hours or capacity. Header has no search/rewards/cart quantity. Cart has no clear-confirmation, option rows, benefit integration or contextual suggestions. Order detail is genuine but mostly receipt/timeline text. Drop empty state has one menu link and no upcoming lifecycle.

Implement photo/brand provenance and correct responsive images rather than disguising vectors as photography. Do not copy actual campus imagery, invent popularity, discounts, remaining portions, capacity or endorsements. Whole-product visual/a11y/performance evidence must be newly measured across requested widths and roles; passing old homepage axe is insufficient.

## Verification gaps to close

Historical QuickPick browser test only asserts a heading and absence of a generic error; it does **not** require a feasible result or correct reason. Together browser test navigates a URL obtained directly from `page.url()`, bypassing the copy/paste join form entirely. Budget test only confirms an Add pair button. These tests could pass while the owner's defects remain. Add before-failing cases for the actual submitted ₹1,000 window, copied invitation code/link and whitespace, stale group times, synchronized quantities, rapid actions and atomic combo failure.

The existing suites are valuable commerce/security regressions and should be retained. Run them only with documented isolated fixtures or a restored dedicated test copy, preserving the retained user database. Record exact current counts/results and distinguish historical evidence, source-only review, simulation, physical-device checks and approved live access. No fabricated completion percentage or “competition-ready” conclusion follows from this starting-state audit.
