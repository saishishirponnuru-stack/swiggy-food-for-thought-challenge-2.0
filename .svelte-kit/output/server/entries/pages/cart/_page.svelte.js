import { i as derived, m as attr, o as ensure_array_like, y as escape_html } from "../../../chunks/server2.js";
import { n as money } from "../../../chunks/model.js";
import { n as foodImage } from "../../../chunks/food.js";
import { n as useCart } from "../../../chunks/cart.svelte.js";
import { t as Quantity } from "../../../chunks/Quantity.js";
// src/routes/cart/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const cart = useCart();
		const total = derived(() => cart.state.lines.reduce((sum, line) => sum + line.quantity * line.price, 0));
		$$renderer.push(`<section class="page"><a href="/explore" class="text-link">← Add more food</a> <div class="section-heading" style="margin-top:20px"><div><p class="eyebrow">CAMPUS CANTEEN · SELF PICKUP</p> <h1>Your cart.</h1></div> `);
		if (cart.state.lines.length) $$renderer.push(`<!--[0--><button class="text-link">Clear cart</button>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (cart.state.lines.length) {
			$$renderer.push(`<!--[0--><div class="checkout-grid"><div><section class="panel"><h2>Good food, ready to plan.</h2> <p class="muted">${escape_html(data.pickupCounter)} · Pick a collection window at checkout</p> <!--[-->`);
			const each_array = ensure_array_like(cart.state.lines);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let line = each_array[$$index];
				const item = data.items.find((item) => item.id === line.item_id);
				if (item) {
					$$renderer.push(`<!--[0--><div class="cart-line"><img${attr("src", foodImage(item.image))}${attr("alt", item.name)} width="76" height="68"/> <div class="line-copy"><h3>${escape_html(item.name)}</h3> <p class="cart-options">${escape_html(line.option_names?.join(" · ") || "Standard portion")}</p> <p>${escape_html(money(line.price))} each</p> `);
					if (!item.active || item.stock <= item.walk_in_stock) $$renderer.push(`<!--[0--><span class="error">Currently unavailable. Remove this item before checkout.</span>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></div> `);
					Quantity($$renderer, {
						item,
						options: line.options ?? []
					});
					$$renderer.push(`<!----><strong>${escape_html(money(line.price * line.quantity))}</strong></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--><a class="text-link" href="/food/budget">Find a drink or something on the side →</a></section> <aside class="notice"><strong>Your cart doesn’t reserve food.</strong> <p>At checkout, BreakSync checks stock, preparation, packing and collection together. We’ll
            tell you when your order is actually ready.</p></aside></div> <aside class="panel cart-summary"><h2>Bill details</h2> <div class="bill-row"><span>Food subtotal</span><strong>${escape_html(money(total()))}</strong></div> <div class="bill-row"><span>Campus pickup</span><span>Free</span></div> <a href="/rewards" class="rewards-cart">Campus Rewards · See your demo benefits →</a> <div class="bill-row bill-total"><span>Subtotal</span><strong>${escape_html(money(total()))}</strong></div> <a class="primary full" href="/checkout" aria-label="Choose pickup window"${attr("aria-disabled", cart.state.pending > 0)}>Choose pickup window →</a> <p class="muted" style="font-size:.74rem;margin-top:14px">Benefits are applied to the confirmed bill at checkout. Payments are simulated.</p></aside></div>`);
		} else $$renderer.push(`<!--[-1--><div class="empty warm-empty"><h2>Your next break starts with a bite.</h2> <p>Choose your favourites or let Budget Builder find a meal that fits.</p> <div class="actions" style="justify-content:center"><a class="primary" href="/explore">Explore food</a><a class="secondary" href="/food/budget">Build a budget meal</a></div></div>`);
		$$renderer.push(`<!--]--></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map