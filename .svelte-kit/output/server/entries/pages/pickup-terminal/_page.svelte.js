import { m as attr, y as escape_html } from "../../../chunks/server2.js";
import { t as page } from "../../../chunks/state.js";
import { t as onDestroy } from "../../../chunks/index-server.js";
// src/routes/pickup-terminal/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let credential = "";
		onDestroy(() => void 0);
		$$renderer.push(`<section class="ops-page scanner"><p class="eyebrow">${escape_html(page.data.pickupCounter)} · PICKUP TERMINAL</p> <h1>A good handover.</h1> <p class="muted">Scan the private QR or enter the six-digit code. Verify the items, then explicitly confirm
    collection.</p> <div class="panel">`);
		$$renderer.push(`<!--[-1--><button class="secondary full">Start QR camera</button>`);
		$$renderer.push(`<!--]--> <form style="margin-top:24px"><div class="field"><label for="credential">Pickup code or QR credential</label><input id="credential"${attr("value", credential)} autocomplete="off" maxlength="64" required=""/></div> <button class="primary full"${attr("disabled", true, true)}>Check pickup</button></form> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <p class="muted">Single use · Vendor scoped · Online confirmation required. Camera access needs localhost or
    trusted HTTPS.</p></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map