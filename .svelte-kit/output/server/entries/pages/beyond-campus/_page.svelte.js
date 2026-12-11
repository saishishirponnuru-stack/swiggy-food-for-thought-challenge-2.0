import { m as attr, o as ensure_array_like, y as escape_html } from "../../../chunks/server2.js";
// src/routes/beyond-campus/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<section class="page narrow"><p class="eyebrow">BEYOND CAMPUS · DISTINCT FROM CANTEEN PICKUP</p> <h1>A different kind of food discovery.</h1> <div class="panel"><h2>Authorized Swiggy MCP</h2> <span class="status-pill warn">ACCESS NOT CONNECTED</span> <p style="margin-top:20px">Live discovery requires approved OAuth redirect access and user consent through Swiggy’s
      hosted authorization page. No live tool calls have been made by this prototype.</p> <p class="muted">This experience does not place orders, modify a cart, book a table, or promise that external
      food fits a class break. College delivery policies need independent approval.</p> <a class="text-link" href="https://mcp.swiggy.com/builders/docs/operate/access/" target="_blank" rel="noreferrer">Official access requirements</a></div> <div class="panel"><p class="eyebrow">INDEPENDENT LOCAL FIXTURE</p> <h2>Try the read-only protocol.</h2> <p class="muted">This uses a schema-compatible local MCP server and the official TypeScript client. All results
      are fictional; they are never presented as live Swiggy data.</p> <form method="GET" class="actions"><input aria-label="Fixture restaurant search" name="query"${attr("value", data.query)} placeholder="Try Andhra or food" maxlength="100" required=""/><button class="secondary">Search local fixture</button></form> `);
		if (data.providerError) $$renderer.push(`<!--[0--><p class="error" role="alert">${escape_html(data.providerError)}</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if (data.fixture) {
			$$renderer.push(`<!--[0--><p class="notice" style="margin-top:20px">Provider: independent fixture · Fetched ${escape_html(new Date(data.fixture.fetchedAt).toLocaleTimeString("en-IN"))}</p> `);
			const each_array = ensure_array_like(data.fixture.data.restaurants);
			if (each_array.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let restaurant = each_array[$$index];
					$$renderer.push(`<div class="panel"><h3>${escape_html(restaurant.name)}</h3> <p>${escape_html(restaurant.cuisines.join(" · "))} · ${escape_html(restaurant.availabilityStatus)}</p> <small>${escape_html(restaurant.areaName)} · Fictional content</small></div>`);
				}
			} else $$renderer.push(`<!--[!--><p>No matching fictional restaurants. Try “food”.</p>`);
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map