# Private walkthrough

Current entry: [start the private demo](http://127.0.0.1:5173/demo/start). Select **Start student demo**; no password entry is needed. Staff use normal authenticated sessions. For the exact working scenario, startup commands, timing, role switches and optional takes, follow the [Phase III recording guide](./DEMO_RECORDING_GUIDE.md). See [current QA](./PHASE_III_QA.md) and [performance](./PERFORMANCE_COMPARISON.md).

The canonical outlet uses **Counter A**. The operator controller can prepare four real-food campaigns on a configured working day, freeze the shared clock, advance it deliberately and return to wall time. Repeating a scenario does not erase orders or release valid capacity. The checklist below describes individual role operations, not mandatory sign-ins for each student take.

Run the setup in the README. Keep this on the local machine; no network exposure or public deployment is configured. Use separate browser profiles/private contexts for roles. Demo password for the eight seeded fictional accounts is `CampusDemo!2026`.

1. Operator: sign in as `operator@campus.test`, open `/demo`, choose an example working day around 10:00 am Kolkata. The clock advances with elapsed real time. This is an isolated model, not a real campus schedule.
2. Student: open `/`, inspect the local food photographs, search/filter, open a dish and choose a portion/add-ons. ADD becomes a shared stepper; navigate to cart and verify the same configuration/quantity/bill. There is no pickup/delivery/platform fee. Optionally claim proposed welcome credits once at `/rewards`, then choose a feasible collection window and benefit. Stock, credits and capacity are held together.
3. At the held order, demonstrate pending/failure/retry or simulate success. No payment credentials exist. Cancellation before preparation produces an idempotent simulated refund and releases inventory.
4. Kitchen in its separate session: open `/kitchen`, accept the token. Advance the operator clock to within the reserved preparation interval (roughly collection minus 5 minutes for a dosa example). Starting too early is rejected. Start, complete each actual preparation job and mark ready. The student's independent session updates via private Realtime.
5. Display: sign in with the display account at `/display`. Show only anonymous token/status/counter. Disconnect its browser context to see the safe stale state; reconnect refetches the projection.
6. Pickup: student shows the QR/manual pass. On `/pickup-terminal`, look up the credential, inspect the items, then explicitly confirm handover. A second use is refused. A replacement pass revokes the previous one. Prepared food beyond the merchant-model hold policy cannot be handed over; manager disposition refunds the simulation without returning food to stock.
7. Partner: use `/partner/pos` for an attested cash/external-UPI fictional walk-in. It consumes the same stock/resource allocation. Demonstrate stock adjustments with reasons, price edits, CSV review/import and capacity reduction protection. `/partner/business` computes from recorded local orders and exports CSV; no actual settlement is claimed.
8. QuickPick checks genuine feasible food and explains closed/short breaks; ₹1,000 is supported. Budget Builder offers singles and coherent pairs/triples; add the combination atomically. A manager schedules a real capped Drop. Student2 joins the exact copied Together code or link; preferences follow server business time. Each orders/pays separately and joining reserves no capacity. Cancel a separate unprepared rewards order to demonstrate exact restoration.
9. Admin: `/control` gives campus aggregates; `/twin` runs shared-seed chronological event scenarios in a worker. Show rejected/abandoned/no-show/carryover counts alongside wait percentiles. Change assumptions and export results. `/control/economics` exposes unit economics and downside cases. These are simulations, not campus research.
10. Beyond Campus: show authorized-access-not-connected status, then the independent read-only MCP fixture. Do not describe it as live Swiggy data.

## Local URLs

- Student: http://127.0.0.1:5173/
- Partner: http://127.0.0.1:5173/partner/orders
- Kitchen: http://127.0.0.1:5173/kitchen
- Pickup: http://127.0.0.1:5173/pickup-terminal
- Display: http://127.0.0.1:5173/display
- Control/Twin: http://127.0.0.1:5173/control and http://127.0.0.1:5173/twin
- Health: http://127.0.0.1:5173/api/health

On a phone, `127.0.0.1` refers to the phone itself. A trusted local HTTPS/multi-device setup and explicit network permission are required before sharing a LAN URL. No firewall changes, tunnel or internet exposure have been made. The manual code works without camera access; actual handover still requires an online authorized terminal. Real-device camera and installation prompts are untested unless the QA record says otherwise.

## Retention / reset

All data is fictional and local. QR digests, handover/audit/payment/stock ledgers persist for review; saved browser pickup references expire after 15 minutes and clear on sign-out. There is no telemetry. Do not load actual student or provider PII into this environment. For a new fictional demo use only the explicitly guarded local reset in the README; it erases retained data. A production/pilot deletion and financial retention policy requires institutional, merchant and payment-provider approval and has not been certified here.

## Stop

Press Ctrl+C in the app terminal. `npm.cmd run db:stop` stops this project's Supabase services while preserving data. No unrelated dev server/container should be stopped. Close separate QA browser contexts after the demonstration.
