import { m as attr, o as ensure_array_like, t as attr_class, y as escape_html } from "../../../chunks/server2.js";
import { n as money, r as time } from "../../../chunks/model.js";
import { n as foodImage } from "../../../chunks/food.js";
import { t as Live } from "../../../chunks/Live.js";
// src/routes/orders/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const labels = {
			HELD: "Awaiting payment",
			CONFIRMED: "Confirmed",
			ACCEPTED: "Accepted by kitchen",
			PREPARING: "Preparing",
			READY: "Ready for pickup",
			COLLECTED: "Collected",
			CANCELLED: "Cancelled",
			EXPIRED: "Expired"
		};
		function active(o) {
			return [
				"HELD",
				"CONFIRMED",
				"ACCEPTED",
				"PREPARING",
				"READY"
			].includes(o.status);
		}
		const date = (s) => new Date(s).toLocaleDateString("en-IN", {
			day: "numeric",
			month: "short",
			timeZone: "Asia/Kolkata"
		});
		$$renderer.push(`<section class="page narrow"><div class="section-heading"><h1>Your orders.</h1> `);
		Live($$renderer, {});
		$$renderer.push(`<!----></div> <!--[-->`);
		const each_array = ensure_array_like([true, false]);
		for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
			let current = each_array[$$index_1];
			const rows = data.orders.filter((o) => active(o) === current);
			if (rows.length) $$renderer.push(`<!--[0--><h2>${escape_html(current ? "In progress" : "Past orders")}</h2>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <!--[-->`);
			const each_array_1 = ensure_array_like(rows);
			for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
				let o = each_array_1[$$index];
				$$renderer.push(`<article class="history svelte-1c7g62i"><img${attr("src", foodImage(data.images[o.items[0]?.item_id ?? ""] ?? "masala-dosa"))} width="72" height="72" alt="" loading="lazy" class="svelte-1c7g62i"/> <div class="svelte-1c7g62i"><small>Ordered ${escape_html(date(o.created_at))} · ${escape_html(o.token)}</small> <h3 class="svelte-1c7g62i">${escape_html(o.items.map((i) => i.quantity + " × " + i.name).join(" · "))}</h3> <p class="svelte-1c7g62i">Collection ${escape_html(date(o.slot))}, ${escape_html(time(o.slot))} · <strong>${escape_html(money(o.total))}</strong></p> <span${attr_class("pill svelte-1c7g62i", void 0, {
					"ready": ["READY", "COLLECTED"].includes(o.status),
					"held": o.status === "HELD"
				})}>${escape_html(o.payment === "REFUNDED" ? "Refunded" : labels[o.status] ?? o.status)}</span></div> <a${attr("href", "/orders/" + o.id)}>${escape_html(o.status === "HELD" ? "Continue payment" : o.status === "COLLECTED" ? "View order & reorder" : "View order")} →</a>`);
				if (o.status === "READY") $$renderer.push(`<!--[0--><a${attr("href", "/orders/" + o.id + "/pickup")}>Pickup pass →</a>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></article>`);
			}
			$$renderer.push(`<!--]-->`);
		}
		$$renderer.push(`<!--]--> `);
		if (!data.orders.length) $$renderer.push(`<!--[0--><p>No orders yet. <a href="/explore">Explore the menu</a>.</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map