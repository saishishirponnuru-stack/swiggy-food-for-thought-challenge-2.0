import { i as derived, m as attr, o as ensure_array_like, y as escape_html } from "../../../../chunks/server2.js";
import { n as money } from "../../../../chunks/model.js";
// src/lib/domain/economics.ts
var example = {
	ordersPerDay: 300,
	aovPaise: 6500,
	workingDays: 22,
	monthsPerYear: 9,
	capture: 1,
	incrementalShare: .05,
	commission: .03,
	subscriptionPaise: 0,
	paymentRate: .01,
	supportPaisePerOrder: 200,
	fixedPaise: 8e5,
	onboardingPaise: 12e5,
	amortizationMonths: 12,
	rewardsRate: .02,
	platformRewardShare: 1,
	merchantMargin: .3
};
function economics(v) {
	const orders = v.ordersPerDay * v.workingDays * v.capture, gov = Math.round(orders * v.aovPaise), commission = Math.round(gov * v.commission), revenue = commission + v.subscriptionPaise, payment = Math.round(gov * v.paymentRate), support = Math.round(orders * v.supportPaisePerOrder), onboarding = Math.round(v.onboardingPaise / v.amortizationMonths), rewards = Math.round(gov * (v.rewardsRate ?? 0)), platformRewards = Math.round(rewards * (v.platformRewardShare ?? 1)), merchantRewards = rewards - platformRewards, contribution = revenue - payment - support - v.fixedPaise - onboarding - platformRewards, perOrder = v.aovPaise * (v.commission - v.paymentRate - (v.rewardsRate ?? 0) * (v.platformRewardShare ?? 1)) - v.supportPaisePerOrder;
	return {
		orders,
		gov,
		incrementalGov: Math.round(gov * v.incrementalShare),
		commission,
		revenue,
		payment,
		support,
		onboarding,
		contribution,
		annualContribution: contribution * v.monthsPerYear,
		merchantCommission: commission,
		rewards,
		platformRewards,
		merchantRewards,
		merchantReceipts: gov - commission - merchantRewards,
		merchantContribution: Math.round(gov * (v.merchantMargin ?? 0)) - commission - merchantRewards,
		breakEvenDaily: perOrder > 0 && v.capture > 0 ? Math.max(0, (v.fixedPaise + onboarding - v.subscriptionPaise) / (perOrder * v.workingDays * v.capture)) : null
	};
}
// src/routes/control/economics/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let input = { ...example };
		const result = derived(() => economics(input));
		const fields = [
			{
				key: "rewardsRate",
				label: "Rewards funding / GOV · 0–1",
				step: .005,
				min: 0,
				max: .3
			},
			{
				key: "platformRewardShare",
				label: "Platform share of rewards cost · 0–1",
				step: .1,
				min: 0,
				max: 1
			},
			{
				key: "merchantMargin",
				label: "Merchant contribution margin before commission · 0–1",
				step: .01,
				min: 0,
				max: 1
			},
			{
				key: "ordersPerDay",
				label: "Total campus orders / working day",
				step: 10,
				min: 0,
				max: 1e4
			},
			{
				key: "aovPaise",
				label: "Average order value · paise",
				step: 100,
				min: 100,
				max: 1e5
			},
			{
				key: "workingDays",
				label: "Working days / active month",
				step: 1,
				min: 1,
				max: 31
			},
			{
				key: "monthsPerYear",
				label: "Active months / year (seasonality)",
				step: 1,
				min: 1,
				max: 12
			},
			{
				key: "capture",
				label: "Digital capture share · 0–1",
				step: .05,
				min: 0,
				max: 1
			},
			{
				key: "incrementalShare",
				label: "Genuinely incremental share · 0–1",
				step: .01,
				min: 0,
				max: 1
			},
			{
				key: "commission",
				label: "Commission rate · 0–1",
				step: .005,
				min: 0,
				max: .3
			},
			{
				key: "subscriptionPaise",
				label: "Monthly subscription revenue · paise",
				step: 1e4,
				min: 0,
				max: 1e7
			},
			{
				key: "paymentRate",
				label: "Payment cost rate · 0–1",
				step: .005,
				min: 0,
				max: .1
			},
			{
				key: "supportPaisePerOrder",
				label: "Support cost / digital order · paise",
				step: 10,
				min: 0,
				max: 1e4
			},
			{
				key: "fixedPaise",
				label: "Monthly campus fixed cost · paise",
				step: 1e4,
				min: 0,
				max: 1e7
			},
			{
				key: "onboardingPaise",
				label: "Campus onboarding cost · paise",
				step: 1e4,
				min: 0,
				max: 1e7
			},
			{
				key: "amortizationMonths",
				label: "Onboarding amortization · active months",
				step: 1,
				min: 1,
				max: 60
			}
		];
		const valid = derived(() => fields.every((f) => typeof input[f.key] === "number" && Number.isFinite(input[f.key]) && input[f.key] >= f.min && input[f.key] <= f.max));
		$$renderer.push(`<section class="ops-page"><p class="eyebrow">BUSINESS ASSUMPTIONS · SCENARIOS ONLY</p> <h1>Does the break add up?</h1> <p class="notice">GOV ≠ revenue ≠ profit. All inputs are illustrative, editable and unvalidated. Student markup is
    zero. Subsidized pricing does not establish a merchant margin. No national TAM or lifetime value
    is inferred.</p> <div class="checkout-grid"><div class="panel"><h2>Make the assumptions explicit.</h2> <div class="actions"><button class="secondary">Conservative</button><button class="secondary">Base</button><button class="secondary">Optimistic</button></div> <!--[-->`);
		const each_array = ensure_array_like(fields);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let field = each_array[$$index];
			$$renderer.push(`<label class="field">${escape_html(field.label)}<input type="number"${attr("value", input[field.key])}${attr("min", field.min)}${attr("max", field.max)}${attr("step", field.step)}/></label>`);
		}
		$$renderer.push(`<!--]--><button class="secondary">Reset illustrative assumptions</button></div> <aside>`);
		if (valid()) {
			$$renderer.push(`<!--[0--><div class="panel"><h2>Per active month</h2> <!--[-->`);
			const each_array_1 = ensure_array_like([
				{
					name: "Digital GOV",
					value: result().gov
				},
				{
					name: "GOV attributed to incremental orders (assumption)",
					value: result().incrementalGov
				},
				{
					name: "Commission revenue",
					value: result().commission
				},
				{
					name: "Total platform gross revenue",
					value: result().revenue
				},
				{
					name: "Payment costs",
					value: result().payment
				},
				{
					name: "Support costs",
					value: result().support
				},
				{
					name: "Campus fixed cost",
					value: input.fixedPaise
				},
				{
					name: "Amortized onboarding cost",
					value: result().onboarding
				},
				{
					name: "Platform contribution before other overheads",
					value: result().contribution
				},
				{
					name: "Annual contribution over active months",
					value: result().annualContribution
				}
			]);
			for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
				let metric = each_array_1[$$index_1];
				$$renderer.push(`<div class="bill-row"><span>${escape_html(metric.name)}</span><strong>${escape_html(money(metric.value))}</strong></div>`);
			}
			$$renderer.push(`<!--]--> <hr/> <p><strong>Break-even daily campus orders:</strong> ${escape_html(result().breakEvenDaily === null ? "No break-even at these unit economics" : Math.ceil(result().breakEvenDaily))}</p></div> <aside class="notice"><strong>Merchant and student impact</strong> <p>Rewards funding: ${escape_html(money(result().rewards))}. Platform funds ${escape_html(money(result().platformRewards))}; merchant funds ${escape_html(money(result().merchantRewards))}. This cost is deducted once from each
            party, never counted as new revenue.</p> <p>Merchant receipts after commission and rewards: ${escape_html(money(result().merchantReceipts))}.
            Merchant contribution using your stated margin: ${escape_html(money(result().merchantContribution))} before
            merchant fixed costs.</p> <p>Monthly merchant commission burden: ${escape_html(money(result().merchantCommission))}. Compare this
            with actual voluntary margin bands, displaced walk-in demand and incremental
            contribution before proposing a fee.</p> <p>Test downside capture and fewer active months. The default example deliberately reveals
            a loss with its assumed support and campus costs; it is not a promise of profitability.</p></aside>`);
		} else $$renderer.push(`<!--[-1--><p class="notice">Enter a valid value for every assumption to calculate results.</p>`);
		$$renderer.push(`<!--]--></aside></div> `);
		if (valid()) {
			$$renderer.push(`<!--[0--><div class="panel"><h2>Capture sensitivity</h2> <p>Same total campus demand, different digital adoption. All other inputs stay fixed.</p> <div class="table-wrap"><table><thead><tr><th>Capture</th><th>Digital GOV</th><th>Platform contribution</th><th>Merchant contribution</th></tr></thead><tbody><!--[-->`);
			const each_array_2 = ensure_array_like([
				.2,
				.4,
				.6,
				.8,
				1
			]);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let capture = each_array_2[$$index_2];
				const r = economics({
					...input,
					capture
				});
				$$renderer.push(`<tr><td>${escape_html(Math.round(capture * 100))}%</td><td>${escape_html(money(r.gov))}</td><td>${escape_html(money(r.contribution))}</td><td>${escape_html(money(r.merchantContribution))}</td></tr>`);
			}
			$$renderer.push(`<!--]--></tbody></table></div></div>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map