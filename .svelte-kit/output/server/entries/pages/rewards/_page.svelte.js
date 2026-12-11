import { i as derived, m as attr, o as ensure_array_like, t as attr_class, y as escape_html } from "../../../chunks/server2.js";
import { n as money } from "../../../chunks/model.js";
import "../../../chunks/navigation.js";
// src/routes/rewards/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		const rewards = derived(() => data.rewards);
		$$renderer.push(`<section class="page narrow"><p class="eyebrow">STUDENT REWARDS · PROPOSED CAMPUS BENEFITS</p> <h1>A little more in every break.</h1> <p class="muted">Real ledger. Fictional credits. Campus Rewards is our competition proposal, separate from
    official Swiggy benefits.</p> <div class="checkout-grid"><section class="panel benefit-card"><span class="step-label">YOUR AVAILABLE CAMPUS CREDITS</span> <div class="reward-balance">${escape_html(rewards().available ?? 0)}<small style="font-size:1rem;letter-spacing:0">credits</small></div> <p>${escape_html(money(rewards().available ?? 0))} simulated value · 100 credits = ₹1 in this demo</p> `);
		if (rewards().reserved > 0) $$renderer.push(`<!--[0--><p>${escape_html(rewards().reserved)} credits are held by an unfinished checkout.</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if (rewards().campaign && !rewards().claimed) $$renderer.push(`<!--[0--><button class="primary"${attr("disabled", !rewards().campaign.active, true)}>Claim up to ${escape_html(rewards().campaign.welcome)} demo credits</button>`);
		else $$renderer.push(`<!--[-1--><a class="primary" href="/food/budget">Find a meal within your budget →</a>`);
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section> <section class="panel"><h2>Simple, transparent benefits.</h2> `);
		if (rewards().campaign) $$renderer.push(`<!--[0--><ul class="policy-list"><li>Earn ${escape_html(rewards().campaign.earn_bps / 100)}% of the simulated amount paid after your order is
            collected.</li> <li>Use up to ${escape_html(rewards().campaign.redeem_bps / 100)}% of a bill, capped at ${escape_html(money(rewards().campaign.max_redeem))}.</li> <li>Minimum food subtotal ${escape_html(money(rewards().campaign.min_order))}.</li> <li>Cancelled orders restore redeemed credits once. Unpaid holds release them on expiry.</li> <li>Credits are funded from a capped fictional campaign. No cash-out or real-world monetary
            value.</li></ul>`);
		else $$renderer.push(`<!--[-1--><p>No Campus campaign is configured right now.</p>`);
		$$renderer.push(`<!--]--></section></div> <section class="panel"><h2>Your rewards history</h2> <ul class="ledger-list">`);
		const each_array = ensure_array_like(rewards().history);
		if (each_array.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let index = 0, $$length = each_array.length; index < $$length; index++) {
				let entry = each_array[index];
				$$renderer.push(`<li><div><strong>${escape_html({
					WELCOME: "Welcome credits",
					HOLD: "Checkout benefit held",
					REDEEM: "Benefit used",
					RELEASE: "Checkout hold released",
					RESTORE: "Cancellation credits restored",
					EARN: "Collected-order credits"
				}[entry.kind])}</strong><small>${escape_html(new Date(entry.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }))}</small>`);
				if (entry.order_id) $$renderer.push(`<!--[0--><a class="text-link"${attr("href", `/orders/${entry.order_id}`)}>View your order</a>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <strong${attr_class("", void 0, { "positive": entry.delta > 0 })}>${escape_html(entry.delta > 0 ? "+" : "")}${escape_html(entry.delta)} credits`);
				if (entry.reserved_delta !== 0) $$renderer.push(`<!--[0--><small>Held ${escape_html(entry.reserved_delta > 0 ? "+" : "")}${escape_html(entry.reserved_delta)}</small>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></strong></li>`);
			}
		} else $$renderer.push(`<!--[!--><li>No rewards activity yet. Claim your demo welcome benefit to get started.</li>`);
		$$renderer.push(`<!--]--></ul></section> <aside class="notice"><strong>Official Swiggy Student Rewards</strong> <p>Swiggy has previously offered verified student benefits. This prototype has no authorized
      Student Rewards integration or official benefit entitlement. <a class="text-link" href="https://blog.swiggy.com/swiggy-catalyst/sign-up-for-the-swiggy-student-rewards-program-with-your-college-id-card-now/" target="_blank" rel="noreferrer">Read the official historical announcement</a>.</p></aside></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map