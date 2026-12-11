import { m as attr, o as ensure_array_like, y as escape_html } from "../../../../chunks/server2.js";
import { t as FoodCard } from "../../../../chunks/FoodCard.js";
import { r as time } from "../../../../chunks/model.js";
// src/routes/food/quickpick/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const reasons = {
			INVALID: "Enter a budget between ₹1 and ₹1,000.",
			PAUSED: "The canteen has paused new orders. Please check again shortly.",
			BUDGET: "No dishes fit this budget. Try a higher amount or explore value picks.",
			STOCK: "The dishes in your budget are sold out for online collection.",
			CLOSED: "The canteen has no collection during the next two hours. Check its working days and opening hours.",
			BREAK_TOO_SHORT: "Your break ends before the earliest available collection. Try a longer break.",
			COLLECTION_CAPACITY: "The collection counter has no free handover in this break.",
			PREPARATION_CAPACITY: "The kitchen has no preparation capacity in this break.",
			CAPACITY: "No compatible kitchen and collection capacity is available in this break. Try a later time."
		};
		$$renderer.push(`<section class="page"><a href="/explore" class="text-link">← Explore food</a> <div class="experience-heading"><div><p class="eyebrow">QUICKPICK · BREAKSYNC</p> <h1>Food that fits your break.</h1> <p>Tell us your time and budget. We’ll check stock, preparation and collection together.</p></div> <span class="experience-symbol">◷</span></div> <form class="quickpick-form panel" method="GET"><label class="field">Time available`);
		$$renderer.select({
			name: "minutes",
			value: data.minutes
		}, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like([
				10,
				15,
				20,
				30,
				45,
				60
			]);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let minutes = each_array[$$index];
				$$renderer.option({ value: minutes }, ($$renderer) => {
					$$renderer.push(`${escape_html(minutes)} minutes`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label><label class="field">Budget · ₹<input name="budget" type="number" min="1" max="1000" step="1"${attr("value", data.max)} required=""/></label><label class="check-field"><input name="veg" value="1" type="checkbox"/>Vegetarian only</label><button class="primary">Find my food</button></form> <div class="quick-budget"><!--[-->`);
		const each_array_1 = ensure_array_like([
			30,
			50,
			80,
			100
		]);
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let budget = each_array_1[$$index_1];
			$$renderer.push(`<a${attr("href", `/food/quickpick?minutes=${data.minutes}&budget=${budget}`)}>Under ₹${escape_html(budget)}</a>`);
		}
		$$renderer.push(`<!--]--><span>Campus time ${escape_html(time(data.now))}</span></div> `);
		if (data.candidates.length) {
			$$renderer.push(`<!--[0--><div class="section-heading"><h2>${escape_html(data.candidates.length)} options for this break</h2> <span class="muted">Availability is checked again at checkout</span></div> <div class="food-grid"><!--[-->`);
			const each_array_2 = ensure_array_like(data.candidates);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let candidate = each_array_2[$$index_2];
				FoodCard($$renderer, {
					item: candidate.item,
					slot: candidate.slot
				});
			}
			$$renderer.push(`<!--]--></div>`);
		} else {
			$$renderer.push(`<!--[-1--><div class="empty warm-empty"><h2>No collection fits this break yet.</h2> <p>${escape_html(reasons[data.reason ?? "CAPACITY"])}</p> `);
			if (data.next_collection) $$renderer.push(`<!--[0--><p>Next collection preference: <strong>${escape_html(time(data.next_collection))}</strong>. Food still
          needs an available kitchen window.</p>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <p class="muted">Canteen hours: ${escape_html(data.outletHours)} IST. `);
			if (!data.operating?.open && data.operating?.next) $$renderer.push(`<!--[0-->Next
          operating window: ${escape_html(data.operating.next)}.`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></p> <a class="secondary" href="/food/budget">Plan a meal for later</a> <a class="secondary" href="/explore">Explore the full menu</a></div>`);
		}
		$$renderer.push(`<!--]--></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map