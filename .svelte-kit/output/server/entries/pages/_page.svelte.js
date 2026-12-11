import { l as spread_props, m as attr, o as ensure_array_like, y as escape_html } from "../../chunks/server2.js";
import { t as Catalogue } from "../../chunks/Catalogue.js";
import { n as Icon } from "../../chunks/search.js";
import { t as Shopping_bag } from "../../chunks/shopping-bag.js";
import { a as unitPrice } from "../../chunks/food.js";
import { t as FoodCard } from "../../chunks/FoodCard.js";
import { n as money, r as time } from "../../chunks/model.js";
// node_modules/@lucide/svelte/dist/icons/clock-3.svelte
var __iconData$4 = {
	"name": "clock-3",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}], ["path", { "d": "M12 6v6h4" }]]
};
__iconData$4.node;
function Clock_3($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// node_modules/@lucide/svelte/dist/icons/coins.svelte
var __iconData$3 = {
	"name": "coins",
	"size": 24,
	"node": [
		["path", { "d": "M13.744 17.736a6 6 0 1 1-7.48-7.48" }],
		["path", { "d": "M15 6h1v4" }],
		["path", { "d": "m6.134 14.768.866-.5 2 3.464" }],
		["circle", {
			"cx": "16",
			"cy": "8",
			"r": "6"
		}]
	]
};
__iconData$3.node;
function Coins($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
}
// node_modules/@lucide/svelte/dist/icons/shield-check.svelte
var __iconData$2 = {
	"name": "shield-check",
	"size": 24,
	"node": [["path", { "d": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { "d": "m9 12 2 2 4-4" }]]
};
__iconData$2.node;
function Shield_check($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/sparkles.svelte
var __iconData$1 = {
	"name": "sparkles",
	"size": 24,
	"node": [
		["path", { "d": "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" }],
		["path", { "d": "M20 2v4" }],
		["path", { "d": "M22 4h-4" }],
		["circle", {
			"cx": "4",
			"cy": "20",
			"r": "2"
		}]
	],
	"aliases": ["stars"]
};
__iconData$1.node;
function Sparkles($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/users.svelte
var __iconData = {
	"name": "users",
	"size": 24,
	"node": [
		["path", { "d": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
		["path", { "d": "M16 3.128a4 4 0 0 1 0 7.744" }],
		["path", { "d": "M22 21v-2a4 4 0 0 0-3-3.87" }],
		["circle", {
			"cx": "9",
			"cy": "7",
			"r": "4"
		}]
	]
};
__iconData.node;
function Users($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/routes/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<div class="page"><section class="break-hero"><div class="hero-copy"><p class="eyebrow">ANITS · YOUR CAMPUS, YOUR CANTEEN</p> <h1>Less waiting.<br/><span>More break.</span></h1> <p>Order ahead. Collect on campus.<br/>Keep the best part of your break for you.</p> <a${attr("href", data.user ? `/food/quickpick?minutes=${data.breakMinutes}` : "/explore")} class="primary">Find food for my break</a> <a class="hero-secondary"${attr("href", data.user ? "/explore" : "/demo/start")}>${escape_html(data.user ? "Explore menu" : "Try the student demo")} →</a> <div class="hero-meta">`);
		Shopping_bag($$renderer, { size: 17 });
		$$renderer.push(`<!----> Order ahead <span>·</span> Collect on campus</div></div> <div class="hero-art"><img src="/food/photos/masala-dosa.webp" alt="Crisp masala dosa with sambar and chutneys, generated demonstration food photography" fetchpriority="high" width="960" height="720"/> <div class="break-note">`);
		Clock_3($$renderer, { size: 22 });
		$$renderer.push(`<!----> <div><strong>Your food. Your collection window.</strong><small>Planned around the kitchen, not a timer</small></div></div></div></section> <div class="promise-strip"><span>`);
		Clock_3($$renderer, { size: 18 });
		$$renderer.push(`<!----> Capacity-aware pickup</span><span>`);
		Shopping_bag($$renderer, { size: 18 });
		$$renderer.push(`<!----> Canteen collection. No delivery fee.</span><span>`);
		Shield_check($$renderer, { size: 18 });
		$$renderer.push(`<!----> Private simulated checkout</span></div> `);
		if (data.catalogueError) $$renderer.push(`<!--[0--><p class="error" role="alert">${escape_html(data.catalogueError)}</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <nav class="feature-rail" aria-label="Campus experiences"><a href="/food/quickpick" class="feature-quick">`);
		Clock_3($$renderer, { size: 28 });
		$$renderer.push(`<!----> <strong>QuickPick</strong><span>A short break? Find what fits.</span><b aria-hidden="true">↗</b></a><a href="/food/budget" class="feature-budget">`);
		Coins($$renderer, { size: 28 });
		$$renderer.push(`<!----> <strong>Budget Builder</strong><span>Good food. A little less spend.</span><b aria-hidden="true">↗</b></a><a href="/food/drops" class="feature-drops">`);
		Sparkles($$renderer, { size: 28 });
		$$renderer.push(`<!----> <strong>Campus Drops</strong><span>Fresh batches worth a break.</span><b aria-hidden="true">↗</b></a><a href="/together" class="feature-together">`);
		Users($$renderer, { size: 28 });
		$$renderer.push(`<!----> <strong>Campus Together</strong><span>Your people. Separate bills.</span><b aria-hidden="true">↗</b></a></nav> `);
		if (data.activeOrder) $$renderer.push(`<!--[0--><a class="active-order-banner"${attr("href", `/orders/${data.activeOrder.id}`)}><div><p class="eyebrow">YOUR CURRENT ORDER · ${escape_html(data.activeOrder.token)}</p> <h2>${escape_html(data.activeOrder.status === "READY" ? "Your food is ready to collect." : data.activeOrder.status === "HELD" ? "Finish your simulated payment." : "Your next break is taking shape.")}</h2> <p>${escape_html(data.activeOrder.status.toLowerCase())} · Collection ${escape_html(time(data.activeOrder.slot))}</p></div> <strong>Track order →</strong></a>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (data.previousItems.length) {
			$$renderer.push(`<!--[0--><section class="home-shelf"><div class="section-heading"><h2>Another round of your favourites?</h2> <a class="text-link" href="/orders">Order history →</a></div> <div class="food-grid"><!--[-->`);
			const each_array = ensure_array_like(data.previousItems);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let item = each_array[$$index];
				if (item) {
					$$renderer.push("<!--[0-->");
					FoodCard($$renderer, { item });
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			}
			$$renderer.push(`<!--]--></div></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <section class="rewards-banner"><div><span class="eyebrow">PROPOSED CAMPUS REWARDS</span> <h2>Make every campus break count.</h2> <p>Explore demo credits, transparent benefits and your rewards history.</p></div> <a class="secondary" href="/rewards">Student Rewards →</a></section> `);
		if (data.rewards?.balance > 0) $$renderer.push(`<!--[0--><p class="rewards-balance-home">${escape_html(data.rewards.balance)} demo credits · ${escape_html(money(data.rewards.balance))} before redemption limits. <a href="/rewards">View your benefits →</a></p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <section class="home-shelf"><div class="section-heading"><div><p class="eyebrow">BIG ON THE BREAK. SMALL ON THE BILL.</p> <h2>A bite under ₹30.</h2></div> <a class="text-link" href="/food/budget?budget=30">Build a meal →</a></div> <div class="food-grid"><!--[-->`);
		const each_array_1 = ensure_array_like(data.items.filter((i) => i.active && unitPrice(i) <= 3e3 && i.stock > i.walk_in_stock).slice(0, 4));
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let item = each_array_1[$$index_1];
			FoodCard($$renderer, { item });
		}
		$$renderer.push(`<!--]--></div></section> `);
		Catalogue($$renderer, {
			items: data.items,
			user: data.user
		});
		$$renderer.push(`<!----> <section class="campus-banner"><div><p class="eyebrow">A LITTLE CAMPUS CONTEXT</p> <h2>Familiar canteen. A fresh way to collect.</h2> <p>Explore the ANITS canteen concept, collection point and what we still need to validate.</p></div> <a href="/campus" class="secondary">Meet your campus</a></section></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map