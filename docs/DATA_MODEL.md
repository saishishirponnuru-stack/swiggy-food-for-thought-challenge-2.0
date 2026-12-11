# Data and role model

## Phase II schema additions

32 applied migrations retain the original eleven and add 21. [Ordered actual migration inventory](./qa/phase-ii/runtime.json); [engineering rules](./PHASE_II_ENGINEERING.md).

| Data | Added authoritative representation |
|---|---|
| Configured catalogue | Menu configuration groups/choices, dietary/allergens/keywords/availability; registered local image keys; server quote snapshots include options, preparation minutes and ingredient units |
| Cart recovery | Monotonic carts.revision; private cart_requests actor/request UUID response records; separate configurations remain distinct while total quantity/stock aggregate per item |
| Rewards | Funded reward_campaigns, private reward_accounts, append-only reward_ledger; welcome/hold/redeem/release/restore/earn uniqueness and transaction locks |
| Operational configuration | Campus breaks, vendor counter and schedule, Drop release/cancel/recorded timestamps, scoped reminders, feedback resolution and audited restricted membership changes |
| Activity chronology | Orders/notifications/reward ledger recorded_at retain real receipt order while created_at remains the original demo business date |
| Scenario preparation | Private scenario_runs idempotency; four labelled additive menu items and genuine batches, preserving old records |

Students read only their rewards/private notifications; manager campaign edits are vendor scoped. Campus admins see funding/aggregate oversight and permitted campus controls, not student ledgers. Role changes cannot self-modify or grant admin/operator. Normal clients still cannot directly write commerce tables. Realtime returns no private order snapshots; authorized refetches supply current state.

| Data | Authoritative representation |
|---|---|
| Demo tenancy | `campuses`, `vendors`, `memberships`; dataset constrained to `demo` |
| Menu/resources | `menu_items`, `stations`; integer paise, bounded quantities/durations/resources |
| Shopping | Owner-scoped `carts` containing accepted item/price/quantity references |
| Commitment | `orders` snapshots and reservation/payment/fulfilment states; `allocations` for continuous station minutes, packing and pickup |
| Execution | `preparation_jobs`, recorded accepted/preparing/ready/collected timestamps, delay/disposition flags |
| Financial/inventory trace | Immutable RPC-written `stock_ledger`, `payment_events`, `audit_events` |
| Collection | Private digest-only `pickup_tokens`, vendor/day manual code, expiry and atomic redemption |
| Community/batches | `groups`, `group_members`, `food_batches`, linked scoped orders |
| Personal experience | Owner-scoped `favourites`, `preferences`, `notifications`, order-owned `feedback` |
| Private controls | Demo business clock, HMAC secret and persisted rate counters in `private` schema |

Generated public schema types are in `src/lib/database.types.ts`; catalogue domain types use them. All schema changes are versioned migrations. JSON order snapshots are produced only by the authoritative commerce function, not copied from client totals or dish names.

| Membership | Permitted application capabilities |
|---|---|
| Student | Own cart/order/pass/payment simulation, groups, drops, preferences, issues/favourites |
| Manager | Assigned vendor operations, POS, stock/menu/CSV, capacity/settings, preparation, pickup, prepared disposition and recorded business data |
| Kitchen | Assigned vendor tickets and preparation tasks/delay flags; no payment/stock/menu authority |
| Pickup | Assigned vendor credential lookup and explicit atomic handover |
| Display | Safe projection of anonymous tokens/status/counter; cannot directly read orders |
| Campus admin | Scoped aggregates, funding oversight, reviewed campus configuration and restricted nonprivileged role changes; no unrestricted student ledger/spending history |
| Demo operator | Assigned local demo operations and isolated business clock; no non-demo environment is supported |

Each local fictional account currently has one explicitly granted membership. Multiple concurrent memberships/switching is a remaining scope item; no frontend selector grants roles. Historical order references constrain membership campus reassignment. Direct writes to exposed tables are denied for ordinary clients; all mutating RPCs perform their own role/ownership/tenant checks as well as RLS-safe reads.

Cross-tenant relationships are constrained in the database: order user/campus and vendor/campus, group/order vendor, group member/campus, preparation order/vendor/station, stock item/order/vendor, pickup order/vendor and feedback order/owner. Negative tests include a privileged attempted cross-campus update to demonstrate that foreign keys, independently of UI/RLS, reject it.

The simulator runs only in a separate worker, with editable assumptions and JSON exports. It cannot write live operational data. Local QA accounts and inactive fixture rows are labelled and excluded from normal menu discovery; they are not pilot evidence. The generated local backup and secrets remain ignored, not repository artifacts or public resources.
