# Phase III verification · 6 December 2026

**135 automated cases passed** on the final local stack: 25 + 36 + 29 + 5 + 7 + 33. Static checks and manual inspections below are separate, not extra cases in that total.

| Executed | Verified result |
| --- | --- |
| `npm.cmd test` | 25 unit/contract cases, five files. |
| `npm.cmd run test:db` | 36 original database cases; labelled inactive fixture retained for audit. |
| `npm.cmd run test:db:phase2` | 29 Phase II database cases; transaction rolled back. |
| `node scripts/test-phase-iii-db.mjs` | Five rollback database cases: repeated new scenario request IDs; campaign visibility/history; fixture-food isolation; exact frozen-clock advance and changing revision; expired invitation remains expired after rewind. |
| `npm.cmd run test:db:concurrency` | Seven authenticated race cases; stock, capacity, rewards and invitation protections retained. |
| `$env:TEST_URL='http://127.0.0.1:5173'; npm.cmd run test:e2e` | 33 real Chromium cases passed, no skips. Includes 32 prior scenarios with updated UI assertions and one new multi-session Phase III scenario. |
| `npm.cmd run check`, `npm.cmd run lint`, `npm.cmd run build` | Zero type errors or warnings, ESLint exit 0, production adapter-node build succeeded. |
| Local Supabase schema lint and warning-level security/performance advisors | No schema errors; both advisors returned empty issue lists. Not a penetration test or security certification. |

[Executed suite results](./qa/phase-iii/regression.txt) · [local services and authentication](./qa/phase-iii/services.json) · [recording handoff](./qa/phase-iii/handoff.json) · [preservation check](./qa/phase-iii/preservation.json).

## Actual runtime

- Docker Desktop 4.79.0.230596 installed, Docker Engine 29.5.3 responding. Dedicated `campus_private_local` bridge uses loopback host binding. Retained volume: `supabase_db_SwiggyCampus`. Unrelated containers left alone.
- PostgreSQL 127.0.0.1:56322 accepts actual SQL; gateway 127.0.0.1:56321 serves Auth and PostgREST. Auth and Realtime containers healthy, PostgREST serving real catalogue/role reads. Auth, Realtime and PostgREST internal ports are not published separately. Optional Studio, mail, storage, analytics, pooler and edge runtime are not required by this startup profile.
- Production app bound to 127.0.0.1:5173. [Health](http://127.0.0.1:5173/api/health) returned HTTP 200, `status:ok, database:true, mode:private-demo`. Homepage HTTP 200; regular canonical catalogue 48 active foods. The integrated browser opened the [demo entry](http://127.0.0.1:5173/demo/start).
- Verified sign-in and actual memberships for the two seeded students, manager, kitchen, pickup, display, admin, operator, and dedicated walkthrough student. The student and kitchen separately subscribed to their authenticated private Realtime channels. [Account names and routes](./PHASE_II_ENVIRONMENT.md). Walkthrough uses the one-click entry; no shared password is published to the client.
- Admin restored **Counter A** using reviewed, reasoned, scoped configuration. The recording handoff verified real active coffee campaign, reserve button enabled, real 30-minute QuickPick results, and the clock frozen at approximately **10:00 IST on Monday, 7 December 2026**. No completed orders or ledgers were deleted to reach this state.

## Interaction, accessibility and browser errors

A visitor and signed-in student saw affordable after-hours recommendations, including vegetarian filters and rapid budget changes. A genuine pickup check returned a scheduler-backed answer; a student was refused the operator route. A separate already-open student tab observed the operator's 15-minute advance **without a reload**. Working-day, closed-day and too-short-break QuickPick cases ran. Separate independent sessions exercised group join/close/expiry/privacy and sold-out/cancelled Drops.

The checkout regression measured actual bounding boxes at 390, 768 and 1440 pixels, confirmed the reward control ended before the subtotal, checked overflow and toggled credits. History showed **Awaiting payment**, linked back to the exact hold, and signed payment and cancellation restored the ledger correctly. The multi-role browser journey paid, performed kitchen jobs, observed live student/display updates, collected using the private pass and rejected the duplicate. Other cases covered the local MCP fixture, POS, Twin and restricted workbenches. These are real local test journeys, not a statement that a final competition video has been produced.

Automated axe checks ran on the demo entry, responsive discovery and representative operational pages; the existing suite covers eight homepage widths from 360 to 1920 pixels. No unexpected application console/page errors or failed requests were observed in the after benchmark or interaction profile. The pre-change benchmark recorded **four aborted /api/cart requests**, not four JavaScript exceptions; hard navigation can cancel unfinished reconciliation. The redundant mount read was removed. The owner's original DevTools entries weren't provided, so their precise causes cannot be identified from a count alone. During negative browser tests the server logged expected private-group membership/expiry refusals; these were not startup failures.

## Evidence for private review

[Demo entry](./qa/phase-iii/start.png) · [Budget Builder](./qa/phase-iii/budget.png) · [feasible QuickPick](./qa/phase-iii/quickpick.png) · [current Drops](./qa/phase-iii/drops.png) · [controller](./qa/phase-iii/controller.png) · checkout at [390](./qa/phase-iii/checkout-390.png), [768](./qa/phase-iii/checkout-768.png) and [1440](./qa/phase-iii/checkout-1440.png) px. Browser-rendered images with fictional data; do not present as campus observations.

A read-only checkpoint comparison found all 64 original order IDs, 11 Auth IDs and 11 migration versions from the **pre-Phase-II checkpoint** still present. This comparison is not an inventory snapshot of every later QA transaction. Original migration hashes, dependency lock and Supabase configuration match the retained baseline. Previous environment values are preserved, with one new local student secret in the ignored environment; scanning the built client found no service key, payment secret, walkthrough password or seeded role password. The project remained local.

Remaining: in-hours QuickPick exceeds the 300 ms median objective under the measured load; physical-device camera/PWA/assistive-technology, real campus research and authorized provider access are not verified. See [performance](./PERFORMANCE_COMPARISON.md) and [submission readiness](./SUBMISSION_READINESS.md).
