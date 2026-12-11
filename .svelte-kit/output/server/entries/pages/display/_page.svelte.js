import { i as derived, o as ensure_array_like, y as escape_html } from "../../../chunks/server2.js";
import { t as Live } from "../../../chunks/Live.js";
import "../../../chunks/index-server.js";
// src/routes/display/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const stale = derived(() => false);
		$$renderer.push(`<section class="ops-page"><div class="display-board"><div class="section-heading"><div><p class="eyebrow" style="color:#c5eba8">CAMPUS CANTEEN · ${escape_html(data.pickupCounter)}</p> <h1>Ready for a good break.</h1></div> `);
		Live($$renderer, {});
		$$renderer.push(`<!----></div> `);
		if (stale()) $$renderer.push(`<!--[0--><h2>Updates paused.</h2> <p>Please check your order with the counter team.</p>`);
		else {
			$$renderer.push(`<!--[-1--><div class="token-board">`);
			const each_array = ensure_array_like(data.tokens.filter((t) => t.status === "READY"));
			if (each_array.length !== 0) {
				$$renderer.push("<!--[-->");
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let token = each_array[$$index];
					$$renderer.push(`<article><strong>${escape_html(token.token)}</strong><span>Ready · ${escape_html(token.counter)}</span></article>`);
				}
			} else $$renderer.push(`<!--[!--><h2>Ready tokens will appear here.</h2>`);
			$$renderer.push(`<!--]--></div> <h2 style="margin-top:40px">In the kitchen</h2> <div class="token-board"><!--[-->`);
			const each_array_1 = ensure_array_like(data.tokens.filter((t) => t.status === "PREPARING"));
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let token = each_array_1[$$index_1];
				$$renderer.push(`<article style="border-color:#5e896a;background:#203127"><strong>${escape_html(token.token)}</strong><span>Preparing</span></article>`);
			}
			$$renderer.push(`<!--]--></div>`);
		}
		$$renderer.push(`<!--]--></div></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map