# Architecture and invariants

## Phase II additions

The retained runtime and admission core below now support canonical configured quote lines, ingredient-unit stock accounting, exact option snapshots and transactional rewards holds. A per-layout actor-scoped cart queue uses request UUIDs, session recovery, cross-tab invalidation and monotonic database revisions. Successful checkout clears and advances the existing cart row. Interrupted checkout retries the original nonce/payload. Browser storage never authorizes or prices a transaction.

Private reward accounts/campaigns and an append-only ledger issue funded welcome credits, hold/debit atomically with commerce, earn only at collection and reverse once on eligible expiry/refund. Actual recorded timestamps order activity despite a rewindable business clock. Public rate limits use real time; internal offer subtransactions do not consume public allowances.

Live transports deliver invalidation only. Refetches are serialized/coalesced; Live status requires a successful fresh authorized snapshot. Group lookups lock against closure. Schedule/batch/capacity changes preserve existing commitments. Campus role changes cannot self-promote or grant privileged admin/operator roles. Operator recipes add labelled isolated data, never fake order transitions.

See [engineering detail](./PHASE_II_ENGINEERING.md), [current data model](./DATA_MODEL.md), [acceptance](./PHASE_II_ACCEPTANCE.md) and [QA](./PHASE_II_QA.md). There are 32 applied migrations; the original eleven remain unchanged. Historical assumptions below are refined by these additions.

## Runtime

One SvelteKit 3 modular monolith runs SSR, server loads/actions and endpoints under adapter-node. Svelte 5 runes drive handcrafted components and custom CSS. Auth is Supabase Auth, verified server-side with `getUser()` for each request. Sessions use HttpOnly, same-site cookies; secure flags follow HTTPS. `user_metadata` is never used to authorize. Supabase PostgreSQL is the sole commerce source of truth. No frontend memory store substitutes for it.

The environment guard accepts only the dedicated loopback Supabase and `DEMO_MODE=true`. The schema permits only demo campuses. Normal requests never use the provisioning service-role key. A public invoker RPC calls private, fixed-search-path functions with explicit identity/role/vendor/campus checks. Table writes are not granted to normal clients. Every application table in the exposed schema has RLS; private tables are also RLS-enabled, with no public row access. Read policies distinguish owners, scoped staff, campus aggregate admin and narrow display credentials. Composite foreign keys guard order/member/vendor/campus, preparation allocations, groups, stock ledger and pickup scope.

## Commerce admission

1. Cart rows contain item IDs, quantities and last accepted integer-paise prices. No stock is reserved by browsing or adding.
2. The offers path tries the actual reserve operation in rollback-only subtransactions, so its offers include the same resource checks as a commitment. Offers remain advisory.
3. Reservation acquires a deterministic vendor advisory lock, reclaims expired active holds, validates current server business time, configured working days/holidays/hours, item availability, price, stock and protected walk-in inventory.
4. For each portion, reserve a continuous preparation interval ending before packing. Minute buckets carry integer resource units. Preparation is bounded by a conservative 30-minute search horizon. Packing and handover each use their configured minute resource capacity. Digital admissions subtract the protected walk-in resource allocation. There is no claim of globally optimal scheduling or batching efficiency.
5. Stock is decremented and immutable price/item snapshots, resource allocations, preparation jobs and ledger rows are created in the same transaction. Any failure rolls back all effects.
6. Five-minute holds expire at server-derived time, at most five minutes and before collection. Idempotency is unique per actor/key. The pg_cron job and safe reclaim both release only ACTIVE holds once. Prepared food is never restocked by expiry.

The SQL planner is authoritative. TypeScript pure functions support explainable prechecks and tests. All live commitments use UTC timestamps and campus-local scheduling boundaries. Demo clock injection is isolated in a private table and changeable only by the demo operator; real Auth token validity is unaffected.

## State transitions

| Domain | Allowed progression/effects |
|---|---|
| Reservation | ACTIVE → COMMITTED on valid signed success; ACTIVE → RELEASED on cancellation, or EXPIRED, with one stock release |
| Payment | CREATED/PENDING/FAILED can retry while held; server-signed success → SUCCEEDED; eligible cancellation/disposition → simulated REFUNDED; late callback rejected and recorded |
| Fulfilment | HELD → CONFIRMED → ACCEPTED → PREPARING → READY → COLLECTED |
| Student cancellation | HELD/CONFIRMED/ACCEPTED only; releases stock and capacity once |
| Prepared disposition | Authorized merchant only; PREPARING/READY → CANCELLED + explicit discarded disposition/refund, with **no restock** |
| Delay | Independent flag; confirmed window is never silently changed |

Only the server signs demo provider events, binding actor, order, outcome and tender. The database verifies the HMAC against a private signing secret. This is an isolated simulation, not a gateway integration. Cash/external UPI in POS are merchant-attested records, never payment verification. Every order uses the same admission/stock path.

Preparation cannot start before the allocated interval. All jobs must finish before READY. Configurable merchant-model hold policy bounds early readiness and ready-to-handover time; actual safe limits must be validated per dish before a real pilot. Accepted/preparing/ready/collected timestamps are recorded. These are operational timestamps, not measured physical queue arrival times.

## Collection and realtime

Pickup QR contains only 32 cryptographically random bytes encoded as an opaque credential. Only its SHA-256 digest is persisted. Six-digit fallback is vendor/business-day scoped and available only to authorized pickup staff. Lookup does not hand over. Redemption checks scope, payment, readiness, expiry, configured ready-hold limit and single-use status, then records the handover atomically. Rotation revokes the previous credential. Invalid attempts are counted without rolling the failed-lookup counter back. The public display sees only token/status/counter through a narrow RPC.

Order changes send payload-free invalidation notices on authorized private Supabase Realtime user/vendor topics. Clients refetch the RLS-filtered server snapshot; duplicate/out-of-order notices cannot roll state backward. Reconnect refetches and a 15-second fallback refresh recovers missed events. The public board uses monotonic time since receipt and hides tokens after 30 seconds without a fresh snapshot.

## Extended data

Together codes are high-entropy, expiring invitations. Join reserves nothing. Group RPCs expose preferred time and member/confirmed counts, never peer order contents or payment details. Orders are independently admitted within a compatible window and independently paid.

Drops share the stock/resource admission system, with serialized batch caps and protected walk-in item stock. Cancellation/expiry release the cap by reservation state. The implementation does not assume batch cooking saves time. Favourites/preferences/ready reminders are owner-scoped. Menu import validates a small CSV, previews replacements and applies the entire vendor-scoped set transactionally with stock/audit ledgers. Capacity reductions that would invalidate existing commitments are rejected.

## Simulation and analytics

The worker-based Twin processes ordered request, arrival, billing completion, preparation completion, handover completion, patience and no-show events. Shared seeded exogenous draws feed all three scenarios. Digital modes share the same advance-preparation lead allowance. BreakSync has an explicit workload-estimate admission rule and protects one kitchen resource when possible. It may reject demand or perform worse under some inputs. All outcomes are conserved; work is drained beyond the break. One aggregate preparation stage simplifies the live station graph; packing is included in its duration. No live records are modified.

Wait percentiles cover collected jobs and are reported beside abandonment/rejection/no-show/carryover. Order-to-handover is distinct from in-person wait. Slot adherence is among collected preorders. Queue/utilization are model outputs, not field observations. The economics calculator distinguishes GOV, platform revenue, costs, contribution and assumed incremental GOV; default inputs deliberately include downside costs. Sparse forecasting helper is advisory and not exposed as a calibrated live forecast.

## PWA/privacy

Only versioned static assets are cached. Authenticated HTML and APIs are never cached. A requested pickup reference may be saved in sessionStorage for 15 minutes, scoped by user/order and cleared on sign-out; server validation still governs handover. Offline redemption/payment is unsupported. No analytics telemetry or external font/photo request is added. See retention/deletion notes in the demo guide and research protocol.
