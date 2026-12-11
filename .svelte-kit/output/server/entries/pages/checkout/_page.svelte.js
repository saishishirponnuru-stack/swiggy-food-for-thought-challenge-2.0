import { i as derived, m as attr, o as ensure_array_like, t as attr_class, y as escape_html } from "../../../chunks/server2.js";
import { n as money, r as time } from "../../../chunks/model.js";
import { n as useCart } from "../../../chunks/cart.svelte.js";
import "../../../chunks/navigation.js";
import { t as onDestroy } from "../../../chunks/index-server.js";
// src/routes/checkout/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const cart = useCart();
		let accept = false;
		let useRewards = false;
		const changed = derived(() => data.cart.some((l) => l.price !== l.currentPrice));
		const subtotal = derived(() => data.cart.reduce((s, l) => s + l.currentPrice * l.quantity, 0));
		const rewardCap = derived(() => data.rewards.campaign?.active && subtotal() >= data.rewards.campaign.min_order && new Date(data.serverTime) >= new Date(data.rewards.campaign.starts_at) && new Date(data.serverTime) < new Date(data.rewards.campaign.ends_at) ? Math.max(0, Math.min(data.rewards.available ?? 0, data.rewards.campaign.max_redeem, Math.floor(subtotal() * data.rewards.campaign.redeem_bps / 1e4))) : 0);
		const total = derived(() => subtotal() - 0);
		onDestroy(() => {});
		derived(() => "campus-checkout:" + data.user.id);
		$$renderer.push(`<section class="page"><p class="eyebrow">YOUR BREAK, YOUR WINDOW</p> <h1>Choose your collection.</h1> <div class="checkout-grid"><div><section class="panel"><h2>Collect from ${escape_html(data.pickupCounter)}</h2> `);
		if (data.group) $$renderer.push(`<!--[0--><p class="notice">Together window · ${escape_html(time(data.group.preferred_slot))}. Only currently feasible compatible
            slots are shown. Each member pays separately.</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <p>Campus Canteen · ANITS fictional model</p> <p class="muted">Choose one of the currently feasible pickup windows. BreakSync includes preparation,
          packing and counter capacity, with an allocation protected for walk-ins.</p> <div class="slot-grid"><!--[-->`);
		const each_array = ensure_array_like(data.slots);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let slot = each_array[$$index];
			$$renderer.push(`<button${attr("aria-pressed", data.slots[0] === slot)}${attr("disabled", false, true)}${attr_class("", void 0, { "selected": data.slots[0] === slot })}>${escape_html(new Intl.DateTimeFormat("en-IN", {
				timeZone: "Asia/Kolkata",
				day: "numeric",
				month: "short"
			}).format(new Date(slot)))}<br/><strong>${escape_html(time(slot))}</strong></button>`);
		}
		$$renderer.push(`<!--]--></div> `);
		if (!data.slots.length) $$renderer.push(`<!--[0--><div class="notice">No feasible window is currently available within the next 24 hours. The outlet may be
            closed, paused, sold out or at capacity. <a href="/cart">Review your cart</a></div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section> <aside class="notice"><strong>A window, not a countdown.</strong> <p>We’ll tell you when your order is actually ready. A delayed station can affect
          preparation. You can cancel before preparation starts; confirmed demo payments are
          refunded in the simulation.</p></aside></div> <aside class="panel"><h2>Review your order</h2> <!--[-->`);
		const each_array_1 = ensure_array_like(data.cart);
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let line = each_array_1[$$index_1];
			$$renderer.push(`<div class="bill-row"><span>${escape_html(line.quantity)} × ${escape_html(line.item.name)}<small class="cart-options" style="display:block">${escape_html(line.option_names?.join(" · "))}</small></span><strong>${escape_html(money(line.quantity * line.currentPrice))}</strong></div>`);
		}
		$$renderer.push(`<!--]--> `);
		if (rewardCap() > 0) $$renderer.push(`<!--[0--><label class="reward-choice svelte-jbcej5"><input type="checkbox"${attr("checked", useRewards, true)}${attr("disabled", false, true)} class="svelte-jbcej5"/>Use ${escape_html(rewardCap())}
          Campus credits · ${escape_html(money(rewardCap()))} simulated benefit</label>`);
		else $$renderer.push(`<!--[-1--><a class="text-link" href="/rewards">Explore your Campus Rewards →</a>`);
		$$renderer.push(`<!--]--> <div class="bill-row"><span>Food subtotal</span><span>${escape_html(money(subtotal()))}</span></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="bill-row"><span>Campus pickup</span><span>Free</span></div> <div class="bill-row bill-total"><span>To pay · simulated</span><span>${escape_html(money(total()))}</span></div> `);
		if (changed()) $$renderer.push(`<!--[0--><label class="notice"><input type="checkbox"${attr("checked", accept, true)}/> Prices changed since you added an item. I accept
          the current prices shown above.</label>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--><button class="primary full"${attr("disabled", cart.state.pending > 0 || !data.slots.length || changed() && true, true)}>${escape_html("Reserve for demo payment")}</button> `);
		if (cart.state.pending > 0) $$renderer.push(`<!--[0--><p class="notice">Waiting for your cart updates to be confirmed. The bill will refresh before you reserve.</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <p class="muted" style="font-size:.78rem;margin-top:16px">A short server-timed hold protects this order while you simulate payment. No real money is
        involved.</p></aside></div></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map