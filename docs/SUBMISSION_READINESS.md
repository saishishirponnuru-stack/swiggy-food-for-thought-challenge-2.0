# Submission readiness · private preparation only

The deliverable here is a runnable local prototype and evidence for a submission, **not** an uploaded entry or a validated campus pilot. Do not send the database, repository, role credentials, private pickup secrets or raw recordings to a third party.

## Competition package

The [official Food for Thought challenge site](https://www.foodforthoughtchallenge.in/) is the authority for the accessible prototype video link and business-case PDF of **up to five slides**. Verify the entry window, category and sharing permissions with the organizer before submitting; localhost links do not give judges access. No submission, public upload or public app hosting was performed.

| Slide | Suggested argument | Evidence and limits |
| --- | --- | --- |
| 1 | Why a short student break makes pickup uncertainty costly | Label as a problem hypothesis. Obtain interviews and timed observations with permission; do not invent queue statistics. |
| 2 | Student and canteen sides of the same reservation | Use [student entry](./qa/phase-iii/start.png) and [budget discovery](./qa/phase-iii/budget.png). Describe the atomic hold, not guaranteed wait reductions. |
| 3 | Feasible order → real kitchen work → private handover | Use the [recording guide](./DEMO_RECORDING_GUIDE.md). Mask secrets, names and account addresses in slide/video exports. |
| 4 | Operating model and unit economics | Show fixed-seed Twin and a downside case; list fictional demand, staffing, item price, funded reward, pickup-only and simulated tender assumptions. |
| 5 | Pilot design and integration ask | Propose a limited opt-in canteen trial, baseline/after measurement plan and authorized read-only provider access. No partner, adoption or revenue claim. |

**Ready for owner review:** private screenshots, genuine multi-role local workflow, repeatable recording sequence, engineering evidence. **Not produced or shared here:** edited video, judge-accessible link, final slide PDF or actual submission. Review the cut and access policy before creating a narrowly shared link.

## Provider boundary

Beyond Campus runs an explicitly labelled independent, authenticated, read-only local MCP fixture. The client exercises MCP initialization, tool discovery and a fixture search with invented local data. This is not a Swiggy tool response, OAuth grant, connected account, live reward or upstream transaction. Core ordering runs without it. See [implementation/consent boundary](./MCP_SETUP.md) and [official OAuth documentation](https://mcp.swiggy.com/builders/docs/start/authenticate/). Actual provider demonstration requires an approved registration, authorized scopes/callback and consent, secure tokens, live contract/error checks and permitted attribution. No credentials were requested or simulated to claim live access.

## Unknowns to validate before a pilot

- With campus/canteen permission: verify meals and prices, working days, holidays, accessibility and pickup location; observe peak arrivals, number of counters, staffing, prep distributions, stockouts and actual queues. Fictional menus/maps/settings are not institutional facts.
- Compare comparable baseline and pilot periods; record wait distribution, no-shows, rejected orders, protected walk-in capacity, collection throughput, redemption funding and merchant labor cost. No survey, throughput or conversion figures are asserted here.
- Check low-end Android/iOS Safari/Chrome, touch ergonomics, real camera focus/permission, installability, screen reader, intermittent Wi-Fi and screen recording on the target computer. Desktop Chromium device widths and automated axe do not prove these.
- Obtain consent, usage/retention rules, provider permission and branding review before capturing or sharing actual campus/customer information. No public deployment required to inspect this prototype.
