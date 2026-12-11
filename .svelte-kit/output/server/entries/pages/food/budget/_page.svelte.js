import { i as derived, m as attr, o as ensure_array_like, y as escape_html } from "../../../../chunks/server2.js";
import { n as money, r as time } from "../../../../chunks/model.js";
import { a as unitPrice, i as optionGroups, n as foodImage, t as defaultOptions } from "../../../../chunks/food.js";
import { n as useCart } from "../../../../chunks/cart.svelte.js";
import { t as FoodCard } from "../../../../chunks/FoodCard.js";
import { t as page } from "../../../../chunks/state.js";
import "../../../../chunks/navigation.js";
// src/lib/domain/meals.ts
function buildMeals(items, budget, mode = "best") {
	const prices = /* @__PURE__ */ new Map();
	const units = /* @__PURE__ */ new Map();
	for (const item of items) {
		const options = defaultOptions(item);
		prices.set(item.id, unitPrice(item, options));
		units.set(item.id, 1 + optionGroups(item).flatMap((g) => g.options).filter((o) => options.includes(o.id)).reduce((sum, o) => sum + (o.units ?? 0), 0));
	}
	const eligible = items.filter((item) => item.active && item.stock - item.walk_in_stock >= units.get(item.id) && prices.get(item.id) <= budget).slice(0, 60);
	const result = [];
	const main = (item) => [
		"Breakfast",
		"Meals",
		"Rice"
	].includes(item.category);
	function candidate(group) {
		const total = group.reduce((sum, item) => sum + prices.get(item.id), 0);
		if (total > budget) return;
		const drinks = group.filter((item) => item.category === "Drinks").length, mains = group.filter(main).length, sweets = group.filter((item) => item.category === "Sweets").length;
		if (drinks > 1 || mains > 1 || sweets > 1 || group.length > 1 && group.every((item) => ["Drinks", "Sweets"].includes(item.category))) return;
		const categories = new Set(group.map((item) => item.category));
		if (group.length > 1 && categories.size !== group.length) return;
		if (mode === "breakfast" && !group.some((item) => item.category === "Breakfast")) return;
		if (mode === "meal" && !mains) return;
		if (mode === "drink" && !(mains && drinks)) return;
		if (mode === "snack" && mains) return;
		const score = (mains ? 35 : 10) + (drinks && mains ? 15 : 0) + categories.size * 6 + (mode === "snack" && group.some((item) => item.category === "Snacks") ? 25 : 0) - total / 1e3 - group.reduce((sum, item) => sum + item.minutes, 0) / 2;
		result.push({
			ids: group.map((item) => item.id),
			total,
			score
		});
	}
	for (let a = 0; a < eligible.length; a++) {
		candidate([eligible[a]]);
		for (let b = a + 1; b < eligible.length; b++) {
			candidate([eligible[a], eligible[b]]);
			for (let c = b + 1; c < eligible.length; c++) candidate([
				eligible[a],
				eligible[b],
				eligible[c]
			]);
		}
	}
	result.sort((a, b) => b.score - a.score || a.total - b.total || a.ids.join().localeCompare(b.ids.join()));
	const selected = [];
	const appearances = /* @__PURE__ */ new Map();
	for (const count of [
		1,
		2,
		3
	]) {
		appearances.clear();
		for (const meal of result.filter((meal) => meal.ids.length === count)) {
			if (selected.filter((choice) => choice.ids.length === count).length >= 4) break;
			if (meal.ids.some((id) => (appearances.get(id) ?? 0) >= 3)) continue;
			selected.push(meal);
			for (const id of meal.ids) appearances.set(id, (appearances.get(id) ?? 0) + 1);
		}
	}
	return selected;
}
// src/routes/food/budget/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		useCart();
		const max = derived(() => Math.max(1, Math.min(1e3, Number(page.url.searchParams.get("budget")) || 80)) * 100);
		const mode = derived(() => page.url.searchParams.get("mode") || "best");
		const vegetarian = derived(() => page.url.searchParams.get("veg") === "1");
		const combos = derived(() => buildMeals(data.items.filter((i) => !vegetarian() || i.vegetarian), max(), mode()));
		let checked = {};
		function keyFor(ids) {
			return [
				data.user?.id,
				data.clock?.revision,
				...ids
			].join(":");
		}
		const singles = derived(() => combos().filter((meal) => meal.ids.length === 1));
		const combinations = derived(() => combos().filter((meal) => meal.ids.length > 1));
		function pickup($$renderer, ids) {
			if (data.role === "student") $$renderer.push(`<!--[0--><button class="secondary"${attr("disabled", checked[keyFor(ids)] === "Checking…", true)}>Check pickup</button><small role="status">${escape_html(checked[keyFor(ids)] ?? "Within budget · collection not checked")}</small>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<section class="page"><p class="eyebrow">BUDGET BUILDER</p> <h1>A satisfying break. Within your budget.</h1> <p class="muted">Individual favourites and thoughtfully paired meals at current prices. No made-up discounts.</p> <form class="quickpick-form panel" method="GET"><label class="field">Your budget · ₹<input type="number" name="budget" min="1" max="1000"${attr("value", max() / 100)} required=""/></label><label class="field">What sounds good?`);
		$$renderer.select({
			name: "mode",
			value: mode()
		}, ($$renderer) => {
			$$renderer.option({ value: "best" }, ($$renderer) => {
				$$renderer.push(`Best within budget`);
			});
			$$renderer.option({ value: "snack" }, ($$renderer) => {
				$$renderer.push(`Quick snack`);
			});
			$$renderer.option({ value: "breakfast" }, ($$renderer) => {
				$$renderer.push(`Breakfast`);
			});
			$$renderer.option({ value: "meal" }, ($$renderer) => {
				$$renderer.push(`Filling meal`);
			});
			$$renderer.option({ value: "drink" }, ($$renderer) => {
				$$renderer.push(`Meal and drink`);
			});
		});
		$$renderer.push(`</label><label class="check-field"><input type="checkbox" name="veg" value="1"${attr("checked", vegetarian(), true)}/>Vegetarian only</label><button class="primary">Find combinations</button></form> <div class="quick-budget"><!--[-->`);
		const each_array = ensure_array_like([
			20,
			30,
			40,
			50,
			60,
			80,
			100,
			150
		]);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let budget = each_array[$$index];
			$$renderer.push(`<a${attr("aria-current", max() === budget * 100 ? "true" : void 0)}${attr("href", `/food/budget?budget=${budget}&mode=${mode()}${vegetarian() ? "&veg=1" : ""}`)}>₹${escape_html(budget)}</a>`);
		}
		$$renderer.push(`<!--]--></div> <p class="notice">Within budget · pickup availability is checked separately. `);
		if (!data.user) $$renderer.push(`<!--[0--><a href="/demo/start">Start student demo</a> to check collection.`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></p> `);
		if (singles().length) {
			$$renderer.push(`<!--[0--><h2>Good on their own</h2> <div class="food-grid"><!--[-->`);
			const each_array_1 = ensure_array_like(singles());
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let meal = each_array_1[$$index_1];
				$$renderer.push(`<div>`);
				FoodCard($$renderer, {
					item: data.items.find((item) => item.id === meal.ids[0]),
					slot: meal.slot ?? void 0
				});
				$$renderer.push(`<!---->`);
				pickup($$renderer, meal.ids);
				$$renderer.push(`<!----></div>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (combinations().length) {
			$$renderer.push(`<!--[0--><h2 style="margin-top:36px">Better together, still within budget.</h2> <div class="budget-meals"><!--[-->`);
			const each_array_2 = ensure_array_like(combinations());
			for (let $$index_3 = 0, $$length = each_array_2.length; $$index_3 < $$length; $$index_3++) {
				let meal = each_array_2[$$index_3];
				$$renderer.push(`<article class="meal-card"><div class="meal-photos"><!--[-->`);
				const each_array_3 = ensure_array_like(meal.ids);
				for (let $$index_2 = 0, $$length = each_array_3.length; $$index_2 < $$length; $$index_2++) {
					let id = each_array_3[$$index_2];
					const item = data.items.find((item) => item.id === id);
					$$renderer.push(`<img${attr("src", foodImage(item.image))}${attr("alt", item.name)} width="120" height="90" loading="lazy"/>`);
				}
				$$renderer.push(`<!--]--></div> <div><h2>${escape_html(meal.ids.map((id) => data.items.find((item) => item.id === id).name).join(" + "))}</h2> <strong>${escape_html(money(meal.total))}</strong> <p>${escape_html(money(max() - meal.total))} left in your budget`);
				if (meal.slot) $$renderer.push(`<!--[0-->· Collect ${escape_html(time(meal.slot))}`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></p> `);
				pickup($$renderer, meal.ids);
				$$renderer.push(`<!----> <button class="secondary">${escape_html(meal.ids.length === 2 ? "Add this pair" : "Add this meal")}</button></div></article>`);
			}
			$$renderer.push(`<!--]--></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (!combos().length) $$renderer.push(`<!--[0--><div class="empty warm-empty"><h2>No meal fits these choices right now.</h2> <p>Try a different budget, preference or a later break. We won’t recommend an unavailable
        collection.</p> <a class="secondary" href="/explore">Explore the menu</a></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map