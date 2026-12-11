# Performance comparison · local production build

**Budget Builder and closed-canteen QuickPick met the 300 ms median navigation objective in this run; in-hours QuickPick did not.** Budget chips change the recommendations locally. These are engineering timings on one Windows workstation, not production SLAs or pilot outcomes.

## Comparable navigation measurements (milliseconds)

Same loopback adapter-node app, dedicated PostgreSQL/Auth, Chromium driver, seeded student, routes and parameters. Each value measures a document navigation through visible H1. First visit is the first route sample after login, **not** a cold Docker/database restart. Five subsequent navigations give the warm median and nearest-rank p95 (the largest of five). The initial recording did not store business time in its JSON; the final closed scenario was explicitly set to Sunday 6 December, 20:11 IST. Retained inventory, concurrent workstation load and cache state were not bit-identical. Don't generalize a five-sample tail.

| Route | Before first | After first | Before warm median / p95 | After warm median / p95 |
| --- | ---: | ---: | ---: | ---: |
| Home | 480 | 402 | 253 / 273 | 268 / 288 |
| Budget · ₹80 | 1,778 | 216 | 1,409 / 1,421 | 209 / 220 |
| QuickPick · ten minutes, ₹80 | 2,655 | 260 | 3,115 / 3,725 | 180 / 188 |

[Before samples](./qa/phase-iii/before.json) · [after samples](./qa/phase-iii/after.json) · [runner](../scripts/phase3-benchmark.mjs). Home was 15 ms slower at the median in this comparison; this is not a site-wide speedup claim.

**Working-day control:** at the frozen Monday 10:00 recording scenario, home **301 / 328 ms**, Budget **179 / 193 ms**, and ten-minute QuickPick **501 / 652 ms** (median/p95). QuickPick has actual candidate admissions to evaluate when open. The implementation retains the same reservation checks rather than guessing at stock, counter or preparation capacity to meet a benchmark. A 30-minute break with genuine results is also captured in [the recording screenshot](./qa/phase-iii/quickpick.png). [Working samples](./qa/phase-iii/working.json).

## Breakdown

An additional signed-in run used the isolated QA student, service workers blocked, empty HTTP cache for the measured Budget navigation, Chrome DevTools Protocol and local Server-Timing. These metrics were **not individually instrumented before the change**. The upstream number sums possibly overlapping calls, so it can exceed request wall time. [Raw profile](./qa/phase-iii/profile.json) · [profiler](../scripts/phase3-profile.mjs).

| Measurement | Observed |
| --- | --- |
| Initial Budget HTML / app | TTFB 94.7 ms; document content loaded 229.2 ms; Svelte layout mounted at 282.8 ms. Response-end → mount 187.7 ms includes parsing, JS loading and hydration, not pure Svelte CPU. |
| Server / service reads | Budget app handler 91.3 ms; seven local service calls, 111.6 ms summed. This includes Auth, role and shared layout reads; one catalogue query for Budget and no speculative scheduler calls. |
| PostgreSQL | Authenticated EXPLAIN ANALYZE: regular catalogue 1.021 ms; ten-minute closed QuickPick RPC 9.737 ms. Excludes HTTP/Auth/serialization. Not a busy kitchen benchmark. |
| Browser transfer | Initial measured Budget load: 59,635 bytes across 20 script responses (CDP encoded transfer), 296,672 image bytes (Resource Timing up to visible-image decode). Does not include every possible scrolled image. |
| Budget chip interactions | Eight actual clicks: 44–94 ms, median 74.5 ms, nearest-rank p95 94 ms, **zero route-data requests**. Ten layouts total: 7.12 ms layout, 4.17 ms style recalculation. |
| Cart | Add 77 ms end-to-end / 72.3 ms handler / five local service calls; compensating removal 90 ms / 84.7 ms / four calls. Verified original cart lines restored. Two examples, not latency percentiles. |
| Realtime | On an idle subscribed order-history route, one route-data refresh in 16 seconds following connection (fallback interval 15 seconds); clock revision polling is a separate lightweight authenticated read, not an unconditional page refresh. This is not fan-out load testing. |

Root causes addressed: full-catalogue cart hydration, redundant cart reads on resume, repeated client price calculation, discovery coupled to an offer per recommended meal, and speculative later-slot probes when a short break is already impossible. Layout/auth reads remain authorized; no shared user cache, no cached checkout decisions and no artificial loading delay. The main remaining optimization opportunity is the cost of checking multiple feasible foods during service. Use a read-only profiler and keep actual reservation admission as the reference oracle before replacing that path.
