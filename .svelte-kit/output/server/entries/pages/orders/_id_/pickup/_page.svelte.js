import { i as derived, m as attr, y as escape_html } from "../../../../../chunks/server2.js";
import "../../../../../chunks/index-server.js";
import { r as time } from "../../../../../chunks/model.js";
import { t as Live } from "../../../../../chunks/Live.js";
import "qrcode";
// src/routes/orders/[id]/pickup/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let busy = false;
		derived(() => `campus-pass:${data.user.id}:${data.order.id}`);
		const eligible = derived(() => data.order.payment === "SUCCEEDED" && ![
			"COLLECTED",
			"CANCELLED",
			"EXPIRED"
		].includes(data.order.status));
		$$renderer.push(`<section class="full-pickup"><a class="text-link"${attr("href", `/orders/${data.order.id}`)}>← Order details</a> <p class="eyebrow">PRIVATE PICKUP PASS · ${escape_html(data.pickupCounter)}</p> <h1>${escape_html(data.order.status === "READY" ? "Ready to collect." : data.order.status === "COLLECTED" ? "Handover complete." : "Your campus pickup.")}</h1> <p>Order <strong>${escape_html(data.order.token)}</strong> · Collection ${escape_html(time(data.order.slot))}</p> `);
		Live($$renderer, {});
		$$renderer.push(`<!---->`);
		if (eligible()) {
			$$renderer.push("<!--[0-->");
			$$renderer.push(`<!--[-1--><p>Generate a private QR and six-digit manual code for this order.</p>`);
			$$renderer.push(`<!--]--><button class="secondary"${attr("disabled", busy, true)}>${escape_html("Generate pickup pass")}</button> <p class="muted">A replacement revokes the previous pass. Handover requires an online authorized operator. Keep
      this screen private.</p>`);
		} else $$renderer.push(`<!--[-1--><p class="notice">This order has no active pickup pass.</p>`);
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--><a class="secondary" href="/campus/map">Collection guide</a></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map