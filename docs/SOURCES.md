# Source register and evidence boundaries

Official pages were opened during this build on 1–2 December 2026. Package compatibility and installed versions were checked through npm and executable checks. No private platform API or Swiggy app scraping was used.

| Source | What it supports | Limits |
|---|---|---|
| [ANITS cafeteria](https://www.anits.edu.in/cafe.php) | 3,410 sq ft; 9 am–5:30 pm working days; subsidized cafeteria categories for students/staff | No actual menu, prices, station counts, margins, break timetable, map rights or pilot approval |
| [Food for Thought 2.0](https://www.foodforthoughtchallenge.in/) | 70% business / 30% prototype; 7 Dec registration and 22 Dec submission; private submission requirements | Later dates/eligibility/registration disclaimer should be reconfirmed by the team before submission; nothing submitted here |
| [Swiggy Launchpad, 2019](https://blog.swiggy.com/life-at-swiggy/become-a-campus-ceo-with-swiggy-launchpad/) | Prior campus/canteen digital-ordering initiative | Not proof of current operation or why any initiative changed |
| [Student Rewards, 2025](https://blog.swiggy.com/swiggy-catalyst/sign-up-for-the-swiggy-student-rewards-program-with-your-college-id-card-now/) | Historical identity-verification precedent | Does not authorize this app or create an actual Student Rewards integration |

## Engineering references consulted

- [SvelteKit](https://svelte.dev/docs/kit), [Svelte 5](https://svelte.dev/docs/svelte), [adapter-node](https://svelte.dev/docs/kit/adapter-node), [SvelteKit 3 migration](https://svelte.dev/docs/kit/migrating-to-sveltekit-3). Current stable Kit 3 uses Vite plugin configuration, `#lib` imports, explicit environment variables and the new service-worker modules; the implementation follows those APIs.
- [Supabase changelog](https://supabase.com/changelog.md), [SvelteKit quickstart](https://supabase.com/docs/guides/getting-started/quickstarts/sveltekit), [SSR session guidance](https://supabase.com/docs/guides/auth/server-side), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [Realtime authorization](https://supabase.com/docs/guides/realtime/authorization), [CLI](https://supabase.com/docs/reference/cli/introduction), [local loopback guidance](https://supabase.com/docs/guides/local-development), [pg_cron](https://supabase.com/docs/guides/database/extensions/pg_cron). CLI help/config schema were also inspected. Local security advisor was run; no cloud project was linked.
- [MCP SDK register](https://modelcontextprotocol.io/docs/sdk) and the installed official TypeScript SDK declarations/examples. Streamable HTTP and explicit read-only allowlisting are used; there is no speculative agent layer.

## Swiggy MCP references consulted

[Docs](https://mcp.swiggy.com/builders/docs/), [developer quickstart](https://mcp.swiggy.com/builders/docs/start/developer/), [coding-agent guidance](https://mcp.swiggy.com/builders/docs/start/coding-agents/), [authentication](https://mcp.swiggy.com/builders/docs/start/authenticate/), [protocol](https://mcp.swiggy.com/builders/docs/reference/protocol/), [Food tools](https://mcp.swiggy.com/builders/docs/reference/food/), [search_restaurants schema](https://mcp.swiggy.com/builders/docs/reference/food/search_restaurants.md), [access](https://mcp.swiggy.com/builders/docs/operate/access/), [brand](https://mcp.swiggy.com/builders/docs/operate/brand-guidelines/), [data/compliance](https://mcp.swiggy.com/builders/docs/operate/data-and-compliance/).

The docs permit localhost stub development and describe reviewed redirect access and OAuth 2.1 PKCE for authorized calls. The `get_restaurant_menu.md` page fetch failed during this session; no guessed menu tool schema was implemented. Fixture discovery uses the documented `search_restaurants` structured envelope and clearly fictional values. Live attribution rules apply only after authorized integration; they are not pasted onto unrelated campus fixtures.

## Unverified, replaceable inputs

All individual dishes/prices, dietary descriptions, quantities, station capacities, task durations, resource reservations, example working-day pattern, breaks, holding policy, group/batch behaviour, costs and demand distributions are model assumptions. Original illustrations represent dishes but do not establish their actual sale. Research templates are blank. No survey, impact result, national TAM, margin, hygiene certification, retention improvement or revenue opportunity has been fabricated.
