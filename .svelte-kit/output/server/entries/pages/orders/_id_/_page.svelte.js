import { i as derived, m as attr, o as ensure_array_like, t as attr_class, y as escape_html } from "../../../../chunks/server2.js";
import { n as money, r as time } from "../../../../chunks/model.js";
import "../../../../chunks/navigation.js";
import { t as Live } from "../../../../chunks/Live.js";
import "qrcode";
import "../../../../chunks/index-server.js";
// src/routes/orders/[id]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let busy = false;
		let message = "";
		const order = derived(() => data.order);
		const states = [
			"CONFIRMED",
			"ACCEPTED",
			"PREPARING",
			"READY",
			"COLLECTED"
		];
		$$renderer.push(`<section class="page narrow"><a class="text-link" href="/orders">All your orders</a> <div class="order-head" style="margin-top:24px"><div><p class="eyebrow">CAMPUS CANTEEN · ${escape_html(data.pickupCounter)}</p> <h1>Order ${escape_html(order().token)}</h1></div> `);
		Live($$renderer, {});
		$$renderer.push(`<!----></div> <div class="panel"><div class="order-head"><h2>${escape_html(order().status === "READY" ? "Your food is ready." : order().status === "COLLECTED" ? "Enjoy your break." : order().status === "HELD" ? "One last step." : order().status === "CANCELLED" ? "Your order was cancelled." : order().status === "EXPIRED" ? "Your checkout hold expired." : "We have your order.")}</h2> <span${attr_class("status-pill", void 0, { "warn": order().delayed })}>${escape_html(order().delayed ? "DELAY REPORTED" : order().status)}</span></div> <p>Estimated collection: <strong><time${attr("datetime", order().slot)}>${escape_html(time(order().slot))}</time></strong> · ${escape_html(new Intl.DateTimeFormat("en-IN", {
			timeZone: "Asia/Kolkata",
			day: "numeric",
			month: "short"
		}).format(new Date(order().slot)))}</p> `);
		if (order().delayed) $$renderer.push(`<!--[0--><p class="notice">The kitchen has flagged a delay. Your confirmed window has not been moved. Wait for the
        ready update before collecting.</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if (states.includes(order().status)) {
			$$renderer.push(`<!--[0--><ol class="order-timeline" aria-label="Order progress"><!--[-->`);
			const each_array = ensure_array_like(states);
			for (let j = 0, $$length = each_array.length; j < $$length; j++) {
				let s = each_array[j];
				$$renderer.push(`<li${attr("aria-current", j === states.indexOf(order().status) ? "step" : void 0)}${attr_class("", void 0, { "done": j <= states.indexOf(order().status) })}>${escape_html(s.charAt(0) + s.slice(1).toLowerCase())}</li>`);
			}
			$$renderer.push(`<!--]--></ol>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <ul class="receipt-list"><!--[-->`);
		const each_array_1 = ensure_array_like(order().items);
		for (let index = 0, $$length = each_array_1.length; index < $$length; index++) {
			let item = each_array_1[index];
			$$renderer.push(`<li><span>${escape_html(item.quantity)} × ${escape_html(item.name)}<small class="cart-options" style="display:block">${escape_html(item.option_names?.join(" · "))}</small></span><strong>${escape_html(money(item.quantity * item.price))}</strong></li>`);
		}
		$$renderer.push(`<!--]--></ul> `);
		if (order().reward_points) $$renderer.push(`<!--[0--><div class="bill-row"><span>Food subtotal</span><strong>${escape_html(money(order().subtotal ?? order().total + order().reward_points))}</strong></div> <div class="bill-row positive"><span>Campus Rewards · ${escape_html(order().reward_points)} credits</span><strong>−${escape_html(money(order().reward_points))}</strong></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="bill-row bill-total"><span>Total · simulated</span><strong>${escape_html(money(order().total))}</strong></div> <p class="muted">Payment: ${escape_html(order().payment.toLowerCase().replaceAll("_", " "))} · No real money moved.</p> `);
		if (order().status === "EXPIRED") $$renderer.push(`<!--[0--><p class="notice">Your cart is still available. Stock and capacity will be checked again.</p> <a class="secondary" href="/cart">Review cart &amp; choose a new window</a>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		if (order().status === "HELD") $$renderer.push(`<!--[0--><aside class="notice">Your hold expires at ${escape_html(time(order().expires_at))}. Payment is a local simulation. No card, UPI
        PIN or bank account is needed.</aside> <div class="actions"><button class="primary"${attr("disabled", busy, true)}>Simulate successful payment</button><button class="secondary"${attr("disabled", busy, true)}>Simulate pending</button><button class="secondary"${attr("disabled", busy, true)}>Simulate failure</button></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if ([
			"HELD",
			"CONFIRMED",
			"ACCEPTED"
		].includes(order().status)) $$renderer.push(`<!--[0--><div class="actions"><button class="secondary"${attr("disabled", busy, true)}>Cancel order</button></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if (order().payment === "SUCCEEDED" && ![
			"COLLECTED",
			"CANCELLED",
			"EXPIRED"
		].includes(order().status)) $$renderer.push(`<!--[0--><div class="actions"><button class="primary"${attr("disabled", busy, true)}>${escape_html("Show pickup pass")}</button></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> `);
		if (order().payment === "SUCCEEDED") {
			$$renderer.push(`<!--[0--><section class="panel"><h2>Something we should know?</h2> <label for="issue">Report an order issue</label><textarea id="issue" maxlength="1000" placeholder="Tell the canteen team what happened. Do not include sensitive information.">`);
			const $$body = escape_html(message);
			if ($$body) $$renderer.push(`${$$body}`);
			$$renderer.push(`</textarea><button class="secondary"${attr("disabled", message.trim().length < 5, true)}>Send issue to canteen</button></section>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if (["COLLECTED", "CANCELLED"].includes(order().status)) $$renderer.push(`<!--[0--><button class="secondary"${attr("disabled", busy, true)}>Reorder at current prices · replaces cart</button>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--><button class="secondary">Print demo receipt</button></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map