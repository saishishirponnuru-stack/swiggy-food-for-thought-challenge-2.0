import { _ as run, i as derived, m as attr, o as ensure_array_like, y as escape_html } from "../../../chunks/server2.js";
import "../../../chunks/index-server.js";
import "../../../chunks/navigation.js";
// src/routes/demo/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let base = run(() => (data.preset ?? "") + "T10:00");
		let scenario = "breakfast";
		let busy = false;
		const recipes = [
			{
				id: "breakfast",
				name: "Normal breakfast",
				at: "10:00",
				path: "/explore",
				steps: "Student: choose plain dosa. Reserve, simulate payment, then work the kitchen and pickup terminals."
			},
			{
				id: "lunch",
				name: "Peak lunch break",
				at: "12:00",
				path: "/food/quickpick?minutes=60&budget=1000",
				steps: "Use independent student and POS sessions to admit real orders for the same lunch interval. Compare further offers as resources fill."
			},
			{
				id: "collection",
				name: "Busy collection window",
				at: "12:00",
				path: "/partner/pos",
				steps: "Create several actual walk-in orders, accept and prepare them, then compare the token board and pickup handovers."
			},
			{
				id: "budget",
				name: "Low-budget student",
				at: "10:00",
				path: "/food/budget?budget=50",
				steps: "Choose a coherent meal below ₹50. Add the whole combination and inspect the synchronized cart."
			},
			{
				id: "together",
				name: "Campus Together",
				at: "10:00",
				path: "/together",
				steps: "Student A creates an invitation. Student B pastes the copied code in a separate context. Each orders and pays separately."
			},
			{
				id: "drop",
				name: "Active Campus Drop",
				at: "10:00",
				path: "/food/drops",
				steps: "Open Campus Drops in the student profile. Check the coffee campaign, reserve a portion in its real window and see the remaining quantity change."
			},
			{
				id: "rewards",
				name: "Rewards redemption",
				at: "10:00",
				path: "/rewards",
				steps: "Student explicitly claims welcome credits once. Add food, apply the permitted benefit, pay, then cancel before preparation to verify restoration."
			},
			{
				id: "capacity",
				name: "Walk-in and online capacity",
				at: "10:00",
				path: "/partner/pos",
				steps: "Create actual POS and student orders in separate contexts. Protected resources remain available to walk-ins when digital admission is full."
			},
			{
				id: "pickup",
				name: "Preparation and pickup",
				at: "10:00",
				path: "/kitchen",
				steps: "Student pays. Kitchen accepts, starts at the reserved preparation time, completes every task and marks ready. Pickup checks the private code and confirms once."
			},
			{
				id: "twin",
				name: "Campus Twin comparison",
				at: "10:00",
				path: "/twin",
				steps: "Open the worker-based simulation. Run identical demand and seed across all three models and inspect queue evolution and unserved demand."
			}
		];
		const recipe = derived(() => recipes.find((r) => r.id === scenario));
		$$renderer.push(`<section class="page narrow"><p class="eyebrow">RESTRICTED · DEDICATED LOCAL DEMO</p> <h1>A controllable campus day.</h1> <p class="notice">This controls the fictional database business clock for all demo sessions. Moving forward can
    expire checkout holds and pickup passes. No pilot data or real payments exist in this
    environment.</p> <div class="panel"><h2>Business time</h2> <p>${escape_html(data.status.open ? "Open for service" : "Closed for service")}</p> <div class="actions"><!--[-->`);
		const each_array = ensure_array_like([
			["Breakfast", "09:15"],
			["Morning break", "10:30"],
			["Lunch rush", "12:30"],
			["Afternoon snacks", "15:00"],
			["After hours", "20:11"]
		]);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let [label, at] = each_array[$$index];
			$$renderer.push(`<button class="secondary"${attr("disabled", !data.preset, true)}>${escape_html(label)}</button>`);
		}
		$$renderer.push(`<!--]--></div> <div class="actions"><button class="secondary"${attr("disabled", busy, true)}>${escape_html(data.clock.frozen ? "Resume clock" : "Freeze time")}</button><!--[-->`);
		const each_array_1 = ensure_array_like([
			"5",
			"15",
			"30"
		]);
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let minutes = each_array_1[$$index_1];
			$$renderer.push(`<button class="secondary"${attr("disabled", busy, true)}>+${escape_html(minutes)} min</button>`);
		}
		$$renderer.push(`<!--]--></div> <p>${escape_html(new Date(data.clock.now).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }))} · ${escape_html(data.clock.simulated ? data.clock.frozen ? "Frozen for demonstration" : "Simulated clock, advances in real time" : "Real time")}</p> <label class="field">Asia/Kolkata date and time<input type="datetime-local"${attr("value", base)}/></label> <div class="actions"><button class="primary">Set demo business time</button><button class="secondary">Return to real time</button></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div> <div class="actions"><a href="/partner/orders" class="secondary">Operations</a><a href="/twin" class="secondary">Campus Twin</a></div> <section class="panel"><h2>Prepare a competition scenario</h2> <p>Uses four clearly labelled dishes with an audited stock top-up and the business time shown
      below. Existing orders remain. Preparation and handover still require actual authorized
      actions.</p> <label class="field">Scenario`);
		$$renderer.select({
			"aria-label": "Scenario",
			value: scenario,
			onchange: (event) => base = (data.preset ?? "") + "T" + recipes.find((r) => r.id === event.currentTarget.value).at
		}, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array_2 = ensure_array_like(recipes);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let r = each_array_2[$$index_2];
				$$renderer.option({ value: r.id }, ($$renderer) => {
					$$renderer.push(`${escape_html(r.name)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label> <p>${escape_html(recipe().steps)}</p> <p><strong>Clock to set: ${escape_html(base.replace("T", " "))} · Asia/Kolkata</strong></p> <button class="primary"${attr("disabled", busy, true)}>Review scenario preparation</button>`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <p><a class="text-link"${attr("href", recipe().path)}>Open scenario destination →</a></p> <p class="muted">Student destinations require a separate student session. No identities or statuses are
      impersonated.</p></section></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map