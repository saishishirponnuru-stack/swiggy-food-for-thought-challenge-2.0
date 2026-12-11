# Implementation sequence and outcome

Updated 2 December 2026. This sequence has been executed through local verification. The complete specification is not marked done: extended depth and external dependencies are tracked in [status](./STATUS.md), with evidence in [QA](./QA.md).

| Milestone | Current outcome |
| --- | --- |
| A | Environment, DB/auth, original responsive catalogue and local build gates passed. |
| B | Transactional core implemented; 36 DB integration cases pass, including races, expiry, signatures and conservation. |
| C | Merchant/POS/kitchen/pickup/display implemented; independent browser sessions and safe reconnect pass. |
| D | Main discovery, groups/drops, reminders, schematic and PWA flows pass; richer institutional controls and optional collection/menu capabilities remain deferred. |
| E | Seeded chronological Twin, computed aggregates/economics and blank research kit implemented; live calibration and forecast/history product depth remain outstanding. MCP fixture passes; approved live access unavailable. |
| F | Clean install, check, lint, 18 unit/contract + 36 DB + 14 browser cases, build, responsive/axe/PWA and local advisors passed. Physical devices, additional engines, full accessibility and load testing remain unverified. |

Original sequence:
1. A: verify references/environment; Svelte design system; local Supabase migration, seed and session auth; responsive catalogue.
2. B: transactional reservation, station and pickup capacity, expiry, simulated payment, stock and order state machine.
3. C: merchant/POS, kitchen, secure pickup, safe public display, independent session synchronization.
4. D: feasible QuickPick and budget selection, campus context; extended capabilities only after tested core.
5. E: seeded fair simulator, computed analytics, research templates and editable economics.
6. F: clean installation, typecheck, lint, unit/DB/e2e/build, browser and accessibility verification; documentation.

Core gates: no oversell/overbooking; ownership and role checks; expiry and callback idempotency; checkout to handover in independent sessions.
