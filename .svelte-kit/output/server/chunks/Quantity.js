import { i as derived, m as attr, y as escape_html } from "./server2.js";
import "./index-server.js";
import "./navigation.js";
import { n as useCart } from "./cart.svelte.js";
// src/lib/components/Quantity.svelte
function Quantity($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { item, options } = $$props;
		const cart = useCart();
		const count = derived(() => cart.quantity(item, options));
		if (count() > 0) $$renderer.push(`<!--[0--><div class="stepper commerce-stepper"${attr("aria-label", `${item.name} quantity`)}><button${attr("aria-label", `Remove one ${item.name}`)}${attr("disabled", true, true)}>−</button><output aria-live="polite"${attr("aria-label", `${item.name} quantity`)}>${escape_html(count())}</output><button${attr("aria-label", `Add one ${item.name}`)}${attr("disabled", true, true)}>+</button></div>`);
		else $$renderer.push(`<!--[-1--><button class="add"${attr("aria-label", `Add ${item.name}`)}${attr("disabled", true, true)}>ADD <span aria-hidden="true">+</span></button>`);
		$$renderer.push(`<!--]-->`);
	});
}
export { Quantity as t };

//# sourceMappingURL=Quantity.js.map