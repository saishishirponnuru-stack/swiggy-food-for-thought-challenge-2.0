# Private recording guide · Swiggy Campus

**Start here:** [Student/visitor entry](http://127.0.0.1:5173/demo/start). [Operator controller](http://127.0.0.1:5173/demo) and staff workbenches require an authorized session. This guide is for a local recording, not for public deployment.

## Start or resume on Windows

From this project's PowerShell terminal, check [health](http://127.0.0.1:5173/api/health) first. If it reports `ok`, do not start a second server. On a stopped machine, start Docker Desktop, wait for `docker info`, then:

```powershell
npm.cmd run db:start
npm.cmd run db:migrate
node scripts/enable-local-demo.mjs
npm.cmd run build
npm.cmd start
```

Use the existing workspace, dedicated volumes, installed dependencies and local environment. The startup helper preserves the walkthrough secret. Migration applies outstanding versions, not a reset. No seed or package reinstall is part of resume. Expected app: 127.0.0.1:5173; database gateway: 127.0.0.1:56321; PostgreSQL: 127.0.0.1:56322.

## Before recording

1. Student profile: select **Start student demo**. This authenticates the dedicated local walkthrough student; don't type or reveal its generated secret. Visitor access is a separate read-only path.
2. Staff profile: sign in once as `operator@campus.test` using the private seeded credential in [the local environment record](./PHASE_II_ENVIRONMENT.md). Keep this profile's controller, Kitchen Live and Pickup Terminal in separate tabs; an operator performs authorized actions under their own identity. Use the independent display profile for the anonymous board; a private window sharing cookies with another private window is not an independent profile.
3. On the controller choose **Active Campus Drop** and review the configured working date at **10:00 IST**, then confirm. Freeze during narration. For live preparation use **+5 min** or **Resume clock**. The same date/window reuses campaign IDs. It does not erase purchases, refill normal inventory or grant unlimited capacity. Confirm a real food, open window and remaining portions on screen before capturing.
4. Claim the proposed welcome benefit on the student Rewards screen **only if eligible**. If already claimed, use the existing spendable balance; if exhausted, show the ledger rather than promise another grant. Hide browser password managers/notifications. Never include raw QR/manual codes, the private group link, cookies or environment values in material shared outside the local workspace.

## Main take · follow one order

| Beat | What to show | What proves it |
| --- | --- | --- |
| 0:00–0:20 | Student entry, food photography, then QuickPick with a feasible break such as 30 minutes and ₹80. | Show an actual kitchen-supported window; no countdown promise. |
| 0:20–0:50 | Budget chips, check a pickup opportunity, add one recommendation. Navigate to cart. | The configured portions, quantities and price follow the student; no fee is invented. |
| 0:50–1:20 | Choose an offered BreakSync window. Toggle an eligible reward; reserve, then simulate payment. | Show payable and held → confirmed. A held order is not paid. |
| 1:20–2:00 | Switch to Kitchen Live, find this ticket, accept it. Use the clock to reach the ticket's preparation time. Start and complete every job, then mark ready. | Compare the student's independent live status and the anonymous display token for the **same** ticket. |
| 2:00–2:30 | Student opens private pass; authorized pickup verifies it and confirms handover. Try the same credential again. | Collected status and duplicate refusal; obscure the actual secret in the edit. |
| 2:30–3:00 | Show one fixed-seed Campus Twin comparison and one economics downside case. | Label outputs as fictional scenarios, not measured campus performance, savings or Swiggy forecasts. |

**Optional short takes:** independent student joins an unexpired Together link and pays separately; active coffee Drop versus upcoming lunch; staff attests a simulated walk-in POS order; manager reviews a scoped stock/config change; Beyond Campus explicitly distinguishes local MCP fixture results from disconnected live access. Do not create a real purchase, bookings, payouts or external messages.

## Between takes

Cancel an eligible *unprepared* order through its normal UI if the take is abandoned. For completed orders, retain history. Re-select the working date/window, inspect remaining stock/capacity and use a different offered window if earlier real commitments fill the first. For an after-hours contrast, select **After hours**, show Budget discovery versus QuickPick/Together availability, then return to the working preset. To end the simulation choose **Return to real time**. A frozen clock does not freeze authentication or unlock expired pickup secrets.

See [QA evidence](./PHASE_III_QA.md), [performance](./PERFORMANCE_COMPARISON.md) and [submission checklist](./SUBMISSION_READINESS.md).
