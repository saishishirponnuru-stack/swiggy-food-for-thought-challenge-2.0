import { _ as run, i as derived, l as spread_props, m as attr, o as ensure_array_like, s as head, t as attr_class, y as escape_html } from "../../chunks/server2.js";
import "../../chunks/navigation.js";
import { t as page } from "../../chunks/state.js";
import { t as provideCart } from "../../chunks/cart.svelte.js";
import { n as money } from "../../chunks/model.js";
import "../../chunks/index-server.js";
import { n as Icon, t as Search } from "../../chunks/search.js";
import { t as Shopping_bag } from "../../chunks/shopping-bag.js";
// src/lib/components/BrandMark.svelte
function BrandMark($$renderer, $$props) {
	let { size = 38 } = $$props;
	$$renderer.push(`<svg${attr("width", size)}${attr("height", size)} viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 2C12 2 5 10 5 20c0 12 19 26 19 26s19-14 19-26C43 10 36 2 24 2Z" fill="currentColor"></path><path d="M14 22h20c-1 7-5 11-10 11s-9-4-10-11Z" fill="white"></path><path d="M16 11v7m5-7v7m-2.5-7v12M29 11c-3 2-4 6-2 8h4v4m0-12v12" stroke="white" stroke-width="2.1" stroke-linecap="round"></path><path d="m32 29 6-6" stroke="#FFD7B5" stroke-width="3" stroke-linecap="round"></path></svg>`);
}
// node_modules/@lucide/svelte/dist/icons/chevron-down.svelte
var __iconData$5 = {
	"name": "chevron-down",
	"size": 24,
	"node": [["path", { "d": "m6 9 6 6 6-6" }]]
};
__iconData$5.node;
function Chevron_down($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$5 }]));
}
// node_modules/@lucide/svelte/dist/icons/compass.svelte
var __iconData$4 = {
	"name": "compass",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "12",
		"r": "10"
	}], ["path", { "d": "m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" }]]
};
__iconData$4.node;
function Compass($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$4 }]));
}
// node_modules/@lucide/svelte/dist/icons/house.svelte
var __iconData$3 = {
	"name": "house",
	"size": 24,
	"node": [["path", { "d": "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" }], ["path", { "d": "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" }]],
	"aliases": ["home"]
};
__iconData$3.node;
function House($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$3 }]));
}
// node_modules/@lucide/svelte/dist/icons/map-pin.svelte
var __iconData$2 = {
	"name": "map-pin",
	"size": 24,
	"node": [["path", { "d": "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" }], ["circle", {
		"cx": "12",
		"cy": "10",
		"r": "3"
	}]]
};
__iconData$2.node;
function Map_pin($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$2 }]));
}
// node_modules/@lucide/svelte/dist/icons/receipt-text.svelte
var __iconData$1 = {
	"name": "receipt-text",
	"size": 24,
	"node": [
		["path", { "d": "M13 16H8" }],
		["path", { "d": "M14 8H8" }],
		["path", { "d": "M16 12H8" }],
		["path", { "d": "M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z" }]
	]
};
__iconData$1.node;
function Receipt_text($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/user-round.svelte
var __iconData = {
	"name": "user-round",
	"size": 24,
	"node": [["circle", {
		"cx": "12",
		"cy": "8",
		"r": "5"
	}], ["path", { "d": "M20 21a8 8 0 0 0-16 0" }]],
	"aliases": ["user-2"]
};
__iconData.node;
function User_round($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/routes/+layout.svelte
function _layout($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, children } = $$props;
		const cart = provideCart();
		run(() => data.user?.id ?? null);
		run(() => cart.connect(data.role === "student" ? data.user?.id ?? null : null, data.cartLines ?? [], data.cartVersion ?? 0));
		const count = derived(() => cart.state.lines.reduce((sum, line) => sum + line.quantity, 0));
		const subtotal = derived(() => cart.state.lines.reduce((sum, line) => sum + line.price * line.quantity, 0));
		const ops = derived(() => [
			"/partner",
			"/kitchen",
			"/pickup-terminal",
			"/display",
			"/control",
			"/twin"
		].some((p) => page.url.pathname.startsWith(p)));
		const staff = derived(() => !!data.role && data.role !== "student");
		const workbench = derived(() => data.role === "kitchen" ? "/kitchen" : data.role === "pickup" ? "/pickup-terminal" : data.role === "display" ? "/display" : data.role === "admin" ? "/control" : "/partner/orders");
		head("12qhfyh", $$renderer, ($$renderer) => {
			$$renderer.push(`<meta name="description" content="A private campus pickup competition concept. Fictional menu, simulated payments."/>`);
			$$renderer.title(($$renderer) => {
				$$renderer.push(`<title>${escape_html(data.neutral ? "Campus Canteen" : "Swiggy Campus")} · Less waiting. More break.</title>`);
			});
		});
		$$renderer.push(`<a class="skip" href="#main">Skip to content</a> <div class="concept">PRIVATE COMPETITION CONCEPT <span>· Fictional menu · No real payments</span>`);
		if (data.clock?.simulated) $$renderer.push(`<!--[0--><span>· Demo time ${escape_html(new Date(data.clock.now).toLocaleTimeString("en-IN", {
			timeZone: "Asia/Kolkata",
			hour: "2-digit",
			minute: "2-digit"
		}))}</span>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <header class="header"><a href="/" class="brand"><span class="campus-mark">`);
		BrandMark($$renderer, {});
		$$renderer.push(`<!----></span><span>${escape_html(data.neutral ? "Campus" : "Swiggy")} <b>${escape_html(data.neutral ? "Canteen" : "Campus")}</b></span></a><a href="/campus" class="location">`);
		Map_pin($$renderer, { size: 19 });
		$$renderer.push(`<!----><span><strong>ANITS</strong><small>Campus canteen · model</small></span>`);
		Chevron_down($$renderer, { size: 15 });
		$$renderer.push(`<!----></a> <nav aria-label="Main navigation">`);
		if (!ops()) {
			$$renderer.push(`<!--[0--><a class="header-search" href="/explore#menu">`);
			Search($$renderer, { size: 18 });
			$$renderer.push(`<!---->Search campus food</a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (ops()) {
			$$renderer.push("<!--[0-->");
			if (["manager", "operator"].includes(data.role ?? "")) $$renderer.push(`<!--[0--><a href="/partner/orders">Operations</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if ([
				"manager",
				"kitchen",
				"operator"
			].includes(data.role ?? "")) $$renderer.push(`<!--[0--><a href="/kitchen">Kitchen</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if ([
				"manager",
				"pickup",
				"operator"
			].includes(data.role ?? "")) $$renderer.push(`<!--[0--><a href="/pickup-terminal">Pickup</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (["admin", "operator"].includes(data.role ?? "")) $$renderer.push(`<!--[0--><a href="/control">Campus control</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> `);
			if (data.role === "display") $$renderer.push(`<!--[0--><a href="/display">Token board</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		} else {
			$$renderer.push(`<!--[-1--><a href="/"${attr_class("", void 0, { "active": page.url.pathname === "/" })}>Discover</a><a href="/explore">Explore</a>`);
			if (!staff()) $$renderer.push(`<!--[0--><a href="/rewards" class="rewards-nav">Student Rewards</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--><a${attr("href", staff() ? workbench() : "/orders")}>${escape_html(staff() ? "Workbench" : "My orders")}</a>`);
		}
		$$renderer.push(`<!--]--><a class="account"${attr("aria-label", data.user ? "Account" : "Sign in")} href="/profile">`);
		User_round($$renderer, { size: 20 });
		$$renderer.push(`<!----><span>${escape_html(data.user ? "Account" : "Sign in")}</span></a>`);
		if (!staff()) {
			$$renderer.push(`<!--[0--><a class="cart-nav" href="/cart"${attr("aria-label", count() > 0 ? `Cart, ${count()} items` : "Cart")}>`);
			Shopping_bag($$renderer, { size: 20 });
			$$renderer.push(`<!----><span>Cart</span>`);
			if (count() > 0) $$renderer.push(`<!--[0--><b class="cart-badge">${escape_html(count())}</b>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></nav></header> `);
		if (data.role === "operator" && page.url.pathname !== "/demo") $$renderer.push(`<!--[0--><details class="notice"><summary>Demo controls</summary><a href="/demo">Adjust campus time or select a scenario →</a></details>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <main id="main">`);
		children($$renderer);
		$$renderer.push(`<!----></main> `);
		if (count() > 0 && !ops() && !["/cart", "/checkout"].includes(page.url.pathname) && !page.url.pathname.startsWith("/orders/")) {
			$$renderer.push(`<!--[0--><a class="sticky-cart" aria-label="View cart" href="/cart"><strong>`);
			Shopping_bag($$renderer, { size: 21 });
			$$renderer.push(`<!---->${escape_html(count())} item${escape_html(count() === 1 ? "" : "s")} <span class="cart-divider">|</span> ${escape_html(money(subtotal()))}</strong><span>View cart <span aria-hidden="true">→</span></span></a>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (cart.state.message) $$renderer.push(`<!--[0--><div class="cart-toast" role="alert">${escape_html(cart.state.message)}<button aria-label="Dismiss cart message">×</button></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (!ops()) {
			$$renderer.push(`<!--[0--><nav class="bottom-nav" aria-label="Mobile navigation"><!--[-->`);
			const each_array = ensure_array_like([
				{
					href: "/",
					label: "Home",
					icon: House
				},
				{
					href: "/explore",
					label: "Explore",
					icon: Compass
				},
				{
					href: staff() ? workbench() : "/orders",
					label: staff() ? "Workbench" : "Orders",
					icon: Receipt_text
				},
				{
					href: "/campus",
					label: "Campus",
					icon: Map_pin
				},
				{
					href: "/profile",
					label: "You",
					icon: User_round
				}
			]);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let link = each_array[$$index];
				$$renderer.push(`<a${attr("href", link.href)}${attr_class("", void 0, { "active": page.url.pathname === link.href })}>`);
				if (link.icon) {
					$$renderer.push("<!--[-->");
					link.icon($$renderer, { size: 21 });
					$$renderer.push("<!--]-->");
				} else {
					$$renderer.push("<!--[!-->");
					$$renderer.push("<!--]-->");
				}
				$$renderer.push(`<span>${escape_html(link.label)}</span></a>`);
			}
			$$renderer.push(`<!--]--></nav>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
export { _layout as default };

//# sourceMappingURL=_layout.svelte.js.map