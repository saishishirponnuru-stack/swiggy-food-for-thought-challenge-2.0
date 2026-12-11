import { m as attr, t as attr_class, y as escape_html } from "./server2.js";
import { t as page } from "./state.js";
import { n as money } from "./model.js";
import { a as unitPrice, i as optionGroups, n as foodImage } from "./food.js";
import { t as Quantity } from "./Quantity.js";
// src/lib/components/FoodCard.svelte
function FoodCard($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { item, slot } = $$props;
		$$renderer.push(`<article class="food-card"><a class="food-image"${attr("href", `/vendor/campus-canteen?item=${item.id}`)}><img${attr("src", foodImage(item.image))}${attr("srcset", `${foodImage(item.image)} 480w, ${foodImage(item.image, true)} 960w`)} sizes="(max-width:600px) 46vw,(max-width:1100px) 30vw,280px"${attr("alt", item.name)} loading="lazy" width="480" height="360"/></a> <div class="food-copy"><span${attr_class("veg-mark", void 0, { "nonveg": !item.vegetarian || item.dietary === "egg" })}${attr("aria-label", item.dietary === "egg" ? "Contains egg" : item.vegetarian ? "Vegetarian" : "Non vegetarian")}>●</span> <h3><a${attr("href", `/vendor/campus-canteen?item=${item.id}`)}>${escape_html(item.name)}</a></h3> <p>${escape_html(item.description)}</p> `);
		if (slot) $$renderer.push(`<!--[0--><p class="collection-tag">Collect ${escape_html(new Date(slot).toLocaleTimeString("en-IN", {
			timeZone: "Asia/Kolkata",
			hour: "numeric",
			minute: "2-digit"
		}))}</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="food-bottom"><div><strong>${escape_html(money(unitPrice(item)))}</strong><small>${escape_html(item.stock - item.walk_in_stock > 0 ? "Campus pickup" : "Sold out")}</small></div> `);
		if (!page.data.role || page.data.role === "student") {
			$$renderer.push("<!--[0-->");
			Quantity($$renderer, { item });
		} else $$renderer.push(`<!--[-1--><a class="add"${attr("href", `/vendor/campus-canteen?item=${item.id}`)}>VIEW</a>`);
		$$renderer.push(`<!--]--></div> `);
		if (optionGroups(item).length) $$renderer.push(`<!--[0--><a class="customize-link"${attr("href", `/vendor/campus-canteen?item=${item.id}`)}>Options available</a>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></article>`);
	});
}
export { FoodCard as t };

//# sourceMappingURL=FoodCard.js.map