import "../../../chunks/server2.js";
import { t as Tickets } from "../../../chunks/Tickets.js";
import { t as Live } from "../../../chunks/Live.js";
// src/routes/kitchen/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<section class="ops-page"><div class="ops-heading"><div><p class="eyebrow">KITCHEN LIVE · CAMPUS CANTEEN</p> <h1>Good food. In good time.</h1></div> `);
		Live($$renderer, {});
		$$renderer.push(`<!----></div> <p class="muted">Complete each preparation task before marking the order ready. Collection times are estimates
    until the kitchen confirms readiness.</p> `);
		Tickets($$renderer, {
			orders: data.orders,
			jobs: data.jobs,
			clock: data.clock,
			kitchen: true
		});
		$$renderer.push(`<!----></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map