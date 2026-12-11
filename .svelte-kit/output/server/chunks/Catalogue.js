import { i as derived, l as spread_props, m as attr, o as ensure_array_like, t as attr_class, y as escape_html } from "./server2.js";
import { n as Icon, t as Search } from "./search.js";
import "./index-server.js";
import { t as page } from "./state.js";
import { t as foodMatches } from "./search2.js";
import { a as unitPrice, n as foodImage } from "./food.js";
import { t as FoodCard } from "./FoodCard.js";
// node_modules/@lucide/svelte/dist/icons/leaf.svelte
var __iconData$2 = {
	"name": "leaf",
	"size": 24,
	"node": [["path", { "d": "M11 20a10 10 0 0010-10 25.9 25.9 0 00-1.04-7.281 1 1 0 00-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0011 20" }], ["path", { "d": "M2 21a5 5 0 012.911-4.544C7.613 15.212 8.351 15.24 11 13" }]]
};
__iconData$2.node;
function Leaf($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/sliders-horizontal.svelte
var __iconData$1 = {
	"name": "sliders-horizontal",
	"size": 24,
	"node": [
		["path", { "d": "M10 5H3" }],
		["path", { "d": "M12 19H3" }],
		["path", { "d": "M14 3v4" }],
		["path", { "d": "M16 17v4" }],
		["path", { "d": "M21 12h-9" }],
		["path", { "d": "M21 19h-5" }],
		["path", { "d": "M21 5h-7" }],
		["path", { "d": "M8 10v4" }],
		["path", { "d": "M8 12H3" }]
	]
};
__iconData$1.node;
function Sliders_horizontal($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/utensils.svelte
var __iconData = {
	"name": "utensils",
	"size": 24,
	"node": [
		["path", { "d": "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" }],
		["path", { "d": "M7 2v20" }],
		["path", { "d": "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" }]
	],
	"aliases": ["fork-knife"]
};
__iconData.node;
function Utensils($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/Catalogue.svelte
function Catalogue($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { items, user, compact = false } = $$props;
		let query = page.url.searchParams.get("q") ?? "";
		let search = "";
		let category = "All";
		let veg = false;
		let max = 200;
		let diet = "all";
		let sort = "featured";
		let available = false;
		const categories = derived(() => ["All", ...new Set(items.filter((i) => i.active).map((i) => i.category))]);
		const clock = derived(() => page.data.clock?.now ? new Date(page.data.clock.now) : null);
		const minute = derived(() => clock() ? Number(clock().toLocaleString("en-GB", {
			timeZone: "Asia/Kolkata",
			hour: "2-digit",
			hour12: false
		})) * 60 + Number(clock().toLocaleString("en-GB", {
			timeZone: "Asia/Kolkata",
			minute: "2-digit"
		})) : null);
		const isoDay = derived(() => clock() ? Number(new Intl.DateTimeFormat("en-GB", {
			timeZone: "Asia/Kolkata",
			weekday: "short"
		}).format(clock()).replace("Mon", "1").replace("Tue", "2").replace("Wed", "3").replace("Thu", "4").replace("Fri", "5").replace("Sat", "6").replace("Sun", "7")) : null);
		const vendor = derived(() => page.data.vendors?.[0]);
		const campusDate = derived(() => clock() ? new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Kolkata",
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).format(clock()) : "");
		derived(() => vendor() && minute() !== null && isoDay() !== null && !vendor().paused && minute() >= vendor().open_minute && minute() < vendor().close_minute && vendor().working_days.includes(isoDay()) && !vendor().holidays.includes(campusDate()));
		const filtered = derived(() => items.filter((i) => i.active && foodMatches(i, search) && unitPrice(i) <= 2e4 && true).sort((a, b) => a.sort - b.sort));
		derived(() => "campus-searches:" + (user?.id ?? "guest"));
		if (!compact) {
			$$renderer.push(`<!--[0--><section class="discovery-top"><div class="section-heading"><div><p class="eyebrow">YOUR CANTEEN, YOUR CRAVINGS</p> <h2>What are you in the mood for?</h2></div> <a class="text-link" href="/explore">Explore all food →</a></div> <div class="category-rail"><!--[-->`);
			const each_array = ensure_array_like(categories().filter((c) => c !== "All"));
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let c = each_array[$$index];
				const image = items.find((i) => i.active && i.category === c)?.image ?? "dosa";
				$$renderer.push(`<button${attr("aria-pressed", category === c)}${attr_class("", void 0, { "chosen": category === c })}><img${attr("src", foodImage(image))} alt="" width="96" height="96" loading="lazy"/><span>${escape_html(c === "Drinks" ? "Beverages" : c)}</span></button>`);
			}
			$$renderer.push(`<!--]--><button class="budget-category"><span>₹50</span><strong>Value picks</strong></button></div></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <section class="menu-section" id="menu"><div class="section-heading"><div><p class="eyebrow">CAMPUS CANTEEN · ${escape_html(page.data.pickupCounter)}</p> <h2>${escape_html(compact ? "Explore the menu" : "A good break starts here.")}</h2> <p class="muted catalogue-disclosure">Fictional campus menu and prices. AI-generated demonstration food photos. <a href="/campus#imagery">About the imagery</a></p></div> <span class="result-count">${escape_html(filtered().length)} dishes</span></div> <div class="filter-bar"><div class="search">`);
		Search($$renderer, { size: 20 });
		$$renderer.push(`<!----><input aria-label="Search food"${attr("value", query)} placeholder="Search dosa, meals, chai…"/>`);
		if (query) $$renderer.push(`<!--[0--><button class="search-clear" aria-label="Clear search">×</button>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <button${attr_class("filter", void 0, { "chosen": veg })}${attr("aria-pressed", veg)}>`);
		Leaf($$renderer, { size: 16 });
		$$renderer.push(`<!---->Veg only</button><label class="filter">Under ₹`);
		$$renderer.select({
			"aria-label": "Maximum price",
			value: max
		}, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array_1 = ensure_array_like([
				30,
				50,
				100,
				200
			]);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let value = each_array_1[$$index_1];
				$$renderer.option({ value }, ($$renderer) => {
					$$renderer.push(`${escape_html(value)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label><label class="filter">`);
		Sliders_horizontal($$renderer, { size: 16 });
		$$renderer.push(`<!---->`);
		$$renderer.select({
			"aria-label": "Sort food",
			value: sort
		}, ($$renderer) => {
			$$renderer.option({ value: "featured" }, ($$renderer) => {
				$$renderer.push(`Curated order`);
			});
			$$renderer.option({ value: "price" }, ($$renderer) => {
				$$renderer.push(`Price: low to high`);
			});
			$$renderer.option({ value: "fast" }, ($$renderer) => {
				$$renderer.push(`Preparation time`);
			});
		});
		$$renderer.push(`</label></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="tabs categories"><!--[-->`);
		const each_array_3 = ensure_array_like(categories());
		for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
			let c = each_array_3[$$index_3];
			$$renderer.push(`<button${attr("aria-pressed", category === c)}${attr_class("", void 0, { "active": category === c })}>${escape_html(c)}</button>`);
		}
		$$renderer.push(`<!--]--></div> <div class="secondary-filters"><label><input type="checkbox"${attr("checked", available, true)}${attr("disabled", minute() === null, true)}/>Available at
      campus time</label><label>Dietary choice `);
		$$renderer.select({
			"aria-label": "Dietary choice",
			value: diet
		}, ($$renderer) => {
			$$renderer.option({ value: "all" }, ($$renderer) => {
				$$renderer.push(`All food`);
			});
			$$renderer.option({ value: "veg" }, ($$renderer) => {
				$$renderer.push(`Vegetarian`);
			});
			$$renderer.option({ value: "egg" }, ($$renderer) => {
				$$renderer.push(`Contains egg`);
			});
			$$renderer.option({ value: "nonveg" }, ($$renderer) => {
				$$renderer.push(`Non vegetarian`);
			});
		});
		$$renderer.push(`</label><a href="/food/quickpick">Fits your next break →</a></div> <p class="sr-only" role="status">${escape_html(filtered().length)} matching dishes</p> <div class="food-grid"><!--[-->`);
		const each_array_4 = ensure_array_like(filtered());
		for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
			let item = each_array_4[$$index_4];
			FoodCard($$renderer, { item });
		}
		$$renderer.push(`<!--]--></div> `);
		if (!filtered().length) {
			$$renderer.push(`<!--[0--><div class="empty">`);
			Utensils($$renderer, {});
			$$renderer.push(`<!----> <h3>No matches on this menu.</h3> <p>Try another dish name, category or budget.</p> <button class="secondary">Clear filters</button></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
export { Catalogue as t };

//# sourceMappingURL=Catalogue.js.map