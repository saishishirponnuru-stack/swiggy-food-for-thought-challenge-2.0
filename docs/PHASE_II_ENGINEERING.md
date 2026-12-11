# Phase II engineering changes

The retained Svelte 5 / SvelteKit 3 / strict TypeScript / adapter-node / local Supabase stack remains private. No database reset, volume deletion, cloud linking, public deployment, real payment or external message is part of this work. Dependencies were reused.

## Commerce and cart

Each browser layout owns a cart context; no mutable cart is shared between SSR requests. The browser renders a canonical cart with a serialized optimistic delta queue. A request UUID identifies each mutation. Retries use the same UUID, and the database rejects changed-payload reuse. A whole Budget combination is one atomic mutation. BroadcastChannel and focus reconciliation synchronize tabs; actor-generation checks prevent an old in-flight response from populating a later session.

Unconfirmed requests have actor-scoped session recovery, keepalive transport and identical-nonce replay after reload. Unknown transport outcomes pause for reconciliation rather than becoming a fresh delta. Monotonic database cart revisions fence older GET/navigation responses; mutation responses return the current canonical cart. Successful checkout clears the existing cart row and advances its revision. Logout clears pending recovery records, pickup material and the departing user's recent-search key. Browser storage never authorizes an operation or overrides server pricing.

The server validates options, quantities, current price, active state and ingredient units. A stable key combines the item ID and sorted option IDs. Different portions remain distinct in cart/order snapshots. Quantity is also bounded across configurations. Extra ingredient units consume stock and added preparation minutes consume capacity. A cancellation or expiry releases the exact reserved ingredient units once; prepared disposal does not restock food.

Existing vendor locks and transaction boundaries still coordinate stock, preparation stations, packing, pickup capacity and protected walk-in allocations. Offers use the same admission engine inside rolled-back subtransactions. Joining a group reserves nothing. Public order tokens and private pickup credentials remain separate.

An interrupted checkout response retains the original request and payload in an actor-scoped recovery record. Retrying retrieves the same reservation. Known validation failures release the client retry state; unknown outcomes do not silently acquire a fresh order nonce. Signing, payment state and order ownership remain server controlled. Logout clears pickup and checkout recovery material.

## Rewards

One simulated credit represents one paise; 100 credits represent ₹1. Campaign configuration controls validity, a capped funding budget, welcome issuance, earn rate, redemption percentage, minimum bill and maximum benefit. The default campaign is an explicit proposal.

Welcome credits require an explicit authenticated claim. Campaign/account locks and unique ledger constraints protect concurrent claims. Reservation holds credits in the same transaction as inventory and capacity. Successful signed payment consumes the hold once. Unpaid expiry releases it; cancellation/refund restores a consumed benefit once. Earning occurs only after actual single-use collection, against the simulated amount paid, and remains funding capped. Prepared disposal restores redeemed credits without manufacturing new food stock.

Balances are private. Owners read their append-only ledger; managers edit scoped campaign terms with an audit reason; campus administration sees funding totals without student spending histories. Economics treats rewards as a funding cost, split once between merchant and platform.

## Discovery and invitations

QuickPick uses the authoritative business clock and genuine admission checks. It accepts the reported ₹1,000 budget, accounts for opening/working days, honors configured default prices and distinguishes broad budget, stock, closure, short-break and capacity failures. The historical 08:21 replay proves that opening alone did not explain the reported 60-minute failure; the former browser maximum rejected the requested budget and could leave prior results visible.

Search supports names, descriptions, categories, aliases and bounded typo matching. Budget ranking favors coherent food combinations instead of filling the budget mechanically. Signed-in suggestions carry an actual feasible collection check. Checkout always revalidates.

Together preserves the original 16-hex invitation format. The original copy action copied a full URL into a code-only field. Separate copy-code/copy-link actions and a shared parser now support both inputs, case and whitespace. Collection options derive from server time and hours. Owner closure, leaving, expiry, compatible checkout and each member's own-order status are scoped; peer food, bills and credentials are not returned.

Drops expose actual committed/held portions, protected stock and remaining admission. Pause/cancel/release checks are serialized with admission. Cancelling new admission preserves existing orders for individual resolution. Reminders are explicit, private and in-app only.

## Operations and analysis

Operations combine recent business history with active tickets so older active work is not lost behind a recent-200 limit. Tickets sort by collection and expose state/station filters, configured options and real task gates. POS supports search, categories and choices; a submitted transaction uses an immutable snapshot while controls are busy. Pickup waits for the video element before camera decoding and retains manual fallback.

Activity feeds use real receipt timestamps while retaining the original demo business dates. Rewinding a demonstration therefore cannot hide newly received notifications behind older future-dated fixtures. Request throttles likewise use real time at the public RPC boundary; internal offer simulation does not consume a public request allowance. Pickup lookup/redeem limits remain stricter than ordinary operations.

Stock history exposes the latest thirty actual ledger events. Capacity views show peak occupied and minimum remaining resources in five-minute intervals over the next hour, including active holds and protected allocation. They explicitly do not promise whole-order feasibility. Merchant issue resolution is scoped and audited, and cannot alter payment/refund/order state. Partner and campus schedule reductions protect existing future commitments.

Campus configuration covers breaks, hours, working days, holidays, counters and capacity. Committed/held work prevents invalid schedule/capacity reductions. Reviewed changes record an audit reason. Campus role changes are tenant scoped; self-changes and administrator/operator grants are protected. Counters propagate to collection UI, ready notices and the public board.

The chronological Twin engine is retained. Queue traces and waiting distributions derive from actual events and collected outcomes. Worker results retain the exact computed assumptions; editing a form does not relabel older results. Presets, playback speed and JSON export are functional. Economics includes rewards funding, merchant receipts/contribution, three assumption presets and capture sensitivity. It does not turn GOV into profit or assume institutional margins.

Operator scenarios reuse four clearly labelled additive dishes, audited stock top-ups and an explicit business-clock change. Drop preparation adds a genuine batch. Other recipes guide real student/POS/kitchen/pickup actions; no unrelated status sequence is painted onto the UI. Existing records are retained. Scenario database replay is idempotent by request UUID.

## Evidence boundaries

Live invalidations are coalesced into serialized authorized refetches. A successful refreshed snapshot is required before reporting Live; offline and refresh failures retain explicit stale/snapshot status. Group lookup locks serialize join/order admission against owner closure. Independent Auth concurrency verifies join waits and rejects a committed closure.

The [QA record](./PHASE_II_QA.md) distinguishes rollback SQL fixtures, real authenticated concurrent calls, browser journeys and physical-device limits. Original tests remain; contract/copy assertions changed only for deliberate product behavior, with privacy assertions retained. Historical Phase I records remain available.

Live Swiggy MCP, actual institutional identity/menu/map, measured field outcomes, physical camera success and approved public/pilot operation require external evidence or authorization. The fixture and provider-status boundaries remain explicit. No existing implementation gap is relabelled as a credential blocker.
