import { i as derived, m as attr, o as ensure_array_like, y as escape_html } from "../../../../chunks/server2.js";
import { t as Catalogue } from "../../../../chunks/Catalogue.js";
import { n as money } from "../../../../chunks/model.js";
import { a as unitPrice, i as optionGroups, n as foodImage } from "../../../../chunks/food.js";
import { n as useCart } from "../../../../chunks/cart.svelte.js";
import "../../../../chunks/navigation.js";
import { t as page } from "../../../../chunks/state.js";
import "../../../../chunks/index-server.js";
// src/lib/components/FoodDetail.svelte
function FoodDetail($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { item, favourite, user } = $$props;
		const cart = useCart();
		let options = [];
		let quantity = 1;
		const groups = derived(() => optionGroups(item));
		const price = derived(() => unitPrice(item, options));
		derived(() => groups().every((group) => {
			const count = group.options.filter((option) => options.includes(option.id)).length;
			return count >= group.min && count <= group.max;
		}));
		$$renderer.push(`<section class="detail-grid"><img class="detail-image"${attr("src", foodImage(item.image, true))}${attr("alt", item.name)} width="960" height="720"/> <div class="detail-info"><p class="eyebrow">${escape_html(item.dietary === "egg" ? "CONTAINS EGG" : item.vegetarian ? "VEGETARIAN" : "NON VEGETARIAN")} ·
      CAMPUS CANTEEN</p> <h2>${escape_html(item.name)}</h2> <p>${escape_html(item.description)}</p> <strong class="detail-price">${escape_html(money(price()))}</strong> <p class="muted" style="font-size:.8rem;margin-top:12px">Preparation estimate ${escape_html(item.minutes)} min before packing · Collection is checked at checkout.</p> <!--[-->`);
		const each_array = ensure_array_like(groups());
		for (let index = 0, $$length = each_array.length; index < $$length; index++) {
			let group = each_array[index];
			$$renderer.push(`<fieldset class="option-group"><legend>${escape_html(group.name)} <small>(${escape_html(group.min > 0 ? "Choose " + group.min : "Optional")}${escape_html(group.max > 1 ? ", up to " + group.max : "")})</small></legend><!--[-->`);
			const each_array_1 = ensure_array_like(group.options);
			for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
				let option = each_array_1[$$index];
				$$renderer.push(`<label class="option-choice"><span><input${attr("type", group.max === 1 ? "radio" : "checkbox")}${attr("name", group.id)}${attr("checked", options.includes(option.id), true)}${attr("disabled", option.active === false, true)}/>${escape_html(option.label)}</span><strong>${escape_html(option.price > 0 ? "+" + money(option.price) : "Included")}</strong></label>`);
			}
			$$renderer.push(`<!--]--></fieldset>`);
		}
		$$renderer.push(`<!--]--> <p class="detail-allergens">${escape_html(item.allergens)} Demo food photography does not verify ingredients or portion sizes.</p> `);
		if (!page.data.role || page.data.role === "student") {
			$$renderer.push(`<!--[0--><div class="detail-actions"><label class="field">Quantity<input aria-label="Food quantity" type="number" min="1" max="10"${attr("value", quantity)}/></label><button class="primary"${attr("disabled", true, true)}>Add to my cart · ${escape_html(money(price() * quantity))}</button></div> `);
			if (cart.quantity(item) > 0) $$renderer.push(`<!--[0--><a class="text-link" href="/cart">${escape_html(cart.quantity(item))} in your cart · Review your choices →</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="actions"><button class="secondary"${attr("disabled", true, true)}>${escape_html("Save favourite")}</button></div>`);
		} else $$renderer.push(`<!--[-1--><a class="secondary" href="/profile">Use a student account to order</a>`);
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></section>`);
	});
}
// src/routes/vendor/[slug]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<div class="page"><section class="vendor-title"><p class="eyebrow">FICTIONAL OUTLET · ANITS MODEL</p> <h1>Campus Canteen</h1> <p>Andhra favourites, breakfast and everyday breaks.</p> <p class="muted">${escape_html(data.pickupCounter)} · 9:00 am–5:30 pm on configured working days · Self pickup</p></section> `);
		if (data.selected) {
			$$renderer.push("<!--[0-->");
			FoodDetail($$renderer, {
				item: data.selected,
				favourite: data.favourite,
				user: data.user
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		Catalogue($$renderer, {
			items: data.items,
			user: data.user,
			compact: true
		});
		$$renderer.push(`<!----></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map