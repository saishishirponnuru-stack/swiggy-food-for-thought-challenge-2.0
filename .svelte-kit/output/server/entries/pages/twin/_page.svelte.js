import { i as derived, m as attr, n as attr_style, o as ensure_array_like, y as escape_html } from "../../../chunks/server2.js";
import "../../../chunks/index-server.js";
// src/lib/simulation/engine.ts
var defaults = {
	seed: 42,
	students: 100,
	breakMinutes: 30,
	preorderShare: .45,
	stations: 3,
	billingSeconds: 35,
	prepSeconds: 90,
	handoverSeconds: 15,
	stock: 120,
	patienceMinutes: 15,
	leadMinutes: 10,
	cancelShare: .03,
	noShowShare: .03
};
// src/routes/twin/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let input = { ...defaults };
		let results = [];
		let batches = [];
		let runs = 1;
		let busy = false;
		let time = -600;
		let scenario = 2;
		let speed = 1;
		let computedInput = { ...defaults };
		const names = [
			"Traditional walk-in",
			"Digital · no admission control",
			"BreakSync · protected walk-in resource"
		];
		const result = derived(() => results[scenario]);
		const colors = [
			"#687788",
			"#e19619",
			"#178341"
		];
		const chartEnd = derived(() => results.length ? Math.max(computedInput.breakMinutes * 60, ...results.flatMap((r) => r.events.map((e) => e.at))) : 1800);
		const peak = derived(() => Math.max(1, ...results.map((r) => r.peakQueue)));
		function points(r) {
			return (r.queueSamples ?? []).map((p) => `${40 + (p.at + computedInput.leadMinutes * 60) / (chartEnd() + computedInput.leadMinutes * 60) * 700},${210 - p.count / peak() * 170}`).join(" ");
		}
		const maxTime = derived(() => result() ? Math.max(computedInput.breakMinutes * 60, ...result().events.map((e) => e.at)) : 1800);
		const fields = [
			{
				key: "students",
				label: "Student demand",
				min: 0,
				max: 500,
				step: 10
			},
			{
				key: "breakMinutes",
				label: "Break length · min",
				min: 5,
				max: 120,
				step: 5
			},
			{
				key: "preorderShare",
				label: "Preorder share",
				min: 0,
				max: 1,
				step: .05
			},
			{
				key: "stations",
				label: "Kitchen resources",
				min: 0,
				max: 20,
				step: 1
			},
			{
				key: "prepSeconds",
				label: "Preparation · sec",
				min: 1,
				max: 600,
				step: 10
			},
			{
				key: "billingSeconds",
				label: "Billing · sec",
				min: 0,
				max: 180,
				step: 5
			},
			{
				key: "handoverSeconds",
				label: "Handover · sec",
				min: 1,
				max: 120,
				step: 1
			},
			{
				key: "stock",
				label: "Available portions",
				min: 0,
				max: 1e3,
				step: 10
			},
			{
				key: "patienceMinutes",
				label: "Patience · min",
				min: 1,
				max: 60,
				step: 1
			},
			{
				key: "leadMinutes",
				label: "Preorder lead · min",
				min: 0,
				max: 30,
				step: 1
			},
			{
				key: "cancelShare",
				label: "Preorder cancellation share",
				min: 0,
				max: .5,
				step: .01
			},
			{
				key: "noShowShare",
				label: "Preorder no-show share",
				min: 0,
				max: .5,
				step: .01
			},
			{
				key: "seed",
				label: "Random seed",
				min: 1,
				max: 99999,
				step: 1
			}
		];
		function count(stage) {
			if (!result()) return 0;
			const state = {};
			for (const e of result().events) if (e.at <= time) state[e.id] = e.stage;
			return Object.values(state).filter((s) => s === stage).length;
		}
		$$renderer.push(`<section class="ops-page"><p class="eyebrow">CAMPUS TWIN · SIMULATED, NOT OBSERVED</p> <h1>What happens when the bell rings?</h1> <p class="muted">Explore the tradeoffs of the same demand, stock and resources across three operating models. No
    simulation can change live orders.</p> <div class="checkout-grid"><div><div class="panel"><div class="section-heading"><h2>The campus, in motion.</h2> <span>${escape_html((time / 60).toFixed(1))} min from break start</span></div> <label class="field">Show scenario`);
		$$renderer.select({ value: scenario }, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like(names);
			for (let j = 0, $$length = each_array.length; j < $$length; j++) {
				let name = each_array[j];
				$$renderer.option({ value: j }, ($$renderer) => {
					$$renderer.push(`${escape_html(name)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label><svg viewBox="0 0 780 350" role="img" aria-label="Simulated flow from arrivals through billing, kitchen and pickup to completed orders" style="width:100%;background:#f7f7f8;border-radius:12px"><path d="M100 130H680M400 130v150" fill="none" stroke="#c8cdc7" stroke-width="4"></path><!--[-->`);
		const each_array_1 = ensure_array_like([
			{
				x: 95,
				y: 130,
				name: "Arrivals",
				stage: "arrived"
			},
			{
				x: 270,
				y: 130,
				name: "Billing",
				stage: "billing"
			},
			{
				x: 445,
				y: 130,
				name: "Kitchen",
				stage: "kitchen"
			},
			{
				x: 620,
				y: 130,
				name: "Ready",
				stage: "ready"
			},
			{
				x: 445,
				y: 280,
				name: "Collected",
				stage: "collected"
			}
		]);
		for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
			let node = each_array_1[$$index_1];
			$$renderer.push(`<g><rect${attr("x", node.x - 65)}${attr("y", node.y - 50)} width="130" height="94" rx="12"${attr("fill", node.stage === "collected" ? "#e1f0df" : "#fff")}${attr("stroke", node.stage === "kitchen" ? "#c83f00" : "#ddd")} stroke-width="2"></rect><text${attr("x", node.x)}${attr("y", node.y - 8)} text-anchor="middle" fill="#202020" font-size="28" font-weight="800">${escape_html(count(node.stage))}</text><text${attr("x", node.x)}${attr("y", node.y + 23)} text-anchor="middle" font-size="16" fill="#555">${escape_html(node.name)}</text></g>`);
		}
		$$renderer.push(`<!--]--></svg><input style="width:100%;margin-top:20px" aria-label="Simulation timeline" type="range"${attr("min", -computedInput.leadMinutes * 60)}${attr("max", maxTime())}${attr("value", time)}/> <div class="actions"><label class="field">Playback speed`);
		$$renderer.select({ value: speed }, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array_2 = ensure_array_like([
				.5,
				1,
				2,
				5
			]);
			for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
				let s = each_array_2[$$index_2];
				$$renderer.option({ value: s }, ($$renderer) => {
					$$renderer.push(`${escape_html(s)}×`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label> <button class="primary"${attr("disabled", !results.length, true)}>${escape_html("Play")}</button><button class="secondary">Step 30 seconds</button><button class="secondary">Reset timeline</button><button class="secondary"${attr("disabled", !results.length, true)}>Export assumptions &amp; results</button></div> <p class="muted" style="font-size:.8rem;margin-top:20px">Snapshot counts describe the latest event state for each job. Rejected, cancelled, no-show
          and abandoned jobs are accounted for in the comparison below.</p></div> <aside class="notice"><strong>Shared demand, explicit assumptions.</strong> <p>All models receive identical seeded arrivals, workload, patience and cancellation draws.
          Digital models can prepare during the same stated advance lead. BreakSync protects one
          kitchen resource for walk-ins when at least two exist, and admits online demand using the
          current workload estimate and a five-minute pickup tolerance. Later arrivals can change
          actual adherence. Rejection is counted; an improved wait among served students does not
          imply more demand served.</p> <p>Queue values are modelled. Food workload is a single-stage simplification; packing is
          included in preparation. This simulator is separate from the finer live commerce
          scheduler.</p></aside></div> <aside class="panel"><h2>Change the assumptions.</h2> <div class="actions"><button class="secondary">Quiet breakfast</button><button class="secondary">Lunch rush</button><button class="secondary">One station</button><button class="secondary">Base comparison</button></div> <!--[-->`);
		const each_array_3 = ensure_array_like(fields);
		for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
			let field = each_array_3[$$index_3];
			$$renderer.push(`<label class="field">${escape_html(field.label)}<input type="number"${attr("min", field.min)}${attr("max", field.max)}${attr("step", field.step)}${attr("value", input[field.key])}/></label>`);
		}
		$$renderer.push(`<!--]--><label class="field">Runs · consecutive seeds<input type="number" min="1" max="100"${attr("value", runs)}/></label><button${attr("disabled", busy, true)} class="primary full">${escape_html("Run comparison")}</button></aside></div> <section class="panel twin-chart"><h2>Queue evolution from actual model events</h2> <p class="muted">Arrived students awaiting food or collection, including preparation in progress; excludes
      billing and active handover. The same definition is used for the peak metric.</p> <div class="chart-legend"><!--[-->`);
		const each_array_4 = ensure_array_like(names);
		for (let index = 0, $$length = each_array_4.length; index < $$length; index++) {
			let name = each_array_4[index];
			$$renderer.push(`<span><i${attr_style(`background:${colors[index]}`)}></i>${escape_html(name)}</span>`);
		}
		$$renderer.push(`<!--]--></div> <svg viewBox="0 0 780 260" role="img" aria-label="Three computed queue trajectories over the simulated break"><path d="M40 30V210H740" stroke="#b8bfc2" fill="none"></path><!--[-->`);
		const each_array_5 = ensure_array_like(results);
		for (let index = 0, $$length = each_array_5.length; index < $$length; index++) {
			let r = each_array_5[index];
			$$renderer.push(`<polyline${attr("points", points(r))} fill="none"${attr("stroke", colors[index])} stroke-width="3"></polyline>`);
		}
		$$renderer.push(`<!--]--><text x="40" y="245" font-size="13">−${escape_html(computedInput.leadMinutes)} min</text><text x="650" y="245" font-size="13">${escape_html((chartEnd() / 60).toFixed(1))} min</text><text x="8" y="42" font-size="13">${escape_html(peak())}</text><text x="20" y="215" font-size="13">0</text></svg> <h3>In-person waiting distribution · collected students</h3> <div class="table-wrap"><table><thead><tr><th>Wait</th><!--[-->`);
		const each_array_6 = ensure_array_like(names);
		for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
			let name = each_array_6[$$index_6];
			$$renderer.push(`<th>${escape_html(name)}</th>`);
		}
		$$renderer.push(`<!--]--></tr></thead><tbody><!--[-->`);
		const each_array_7 = ensure_array_like([
			{
				label: "Under 5 min",
				min: 0,
				max: 5
			},
			{
				label: "5–10 min",
				min: 5,
				max: 10
			},
			{
				label: "10–20 min",
				min: 10,
				max: 20
			},
			{
				label: "20+ min",
				min: 20,
				max: 1e400
			}
		]);
		for (let $$index_8 = 0, $$length = each_array_7.length; $$index_8 < $$length; $$index_8++) {
			let bin = each_array_7[$$index_8];
			$$renderer.push(`<tr><td>${escape_html(bin.label)}</td><!--[-->`);
			const each_array_8 = ensure_array_like(results);
			for (let $$index_7 = 0, $$length = each_array_8.length; $$index_7 < $$length; $$index_7++) {
				let r = each_array_8[$$index_7];
				$$renderer.push(`<td><span class="distribution-bar"${attr_style(`--share:${r.waits.filter((w) => w >= bin.min && w < bin.max).length / Math.max(1, r.fulfilled) * 100}%`)}>${escape_html(r.waits.filter((w) => w >= bin.min && w < bin.max).length)}</span></td>`);
			}
			$$renderer.push(`<!--]--></tr>`);
		}
		$$renderer.push(`<!--]--></tbody></table></div> <p class="muted">Rejected, abandoned and no-show demand remains visible below. A shorter wait for those served
      is not proof of higher total service.</p></section> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		if (JSON.stringify(input) !== JSON.stringify(computedInput)) $$renderer.push(`<!--[0--><p class="notice">Results show the last computed assumptions. Run comparison to apply your edits.</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <h2>Three ways to handle the same rush.</h2> <div class="table-wrap"><table><thead><tr><th>Computed metric</th><!--[-->`);
		const each_array_9 = ensure_array_like(names);
		for (let $$index_9 = 0, $$length = each_array_9.length; $$index_9 < $$length; $$index_9++) {
			let name = each_array_9[$$index_9];
			$$renderer.push(`<th>${escape_html(name)}</th>`);
		}
		$$renderer.push(`<!--]--></tr></thead><tbody><!--[-->`);
		const each_array_10 = ensure_array_like([
			{
				key: "fulfilled",
				label: "Collected orders"
			},
			{
				key: "rejected",
				label: "Unserved / admission rejected"
			},
			{
				key: "abandoned",
				label: "Abandoned"
			},
			{
				key: "cancelled",
				label: "Cancelled preorders"
			},
			{
				key: "noShow",
				label: "No-show portions prepared"
			},
			{
				key: "stockouts",
				label: "Rejected for stock"
			},
			{
				key: "carryover",
				label: "Collected after break"
			},
			{
				key: "meanWait",
				label: "Mean in-person wait · min"
			},
			{
				key: "p50",
				label: "P50 in-person wait · min"
			},
			{
				key: "p90",
				label: "P90 in-person wait · min"
			},
			{
				key: "walkinP90",
				label: "Walk-in P90 · min"
			},
			{
				key: "orderToHandover",
				label: "Mean order-to-handover · min"
			},
			{
				key: "preBreakWork",
				label: "Pre-break kitchen work · min"
			},
			{
				key: "peakQueue",
				label: "Peak modelled queue"
			},
			{
				key: "slotAdherence",
				label: "Slot adherence · fraction of collected preorders"
			},
			{
				key: "utilization",
				label: "Kitchen utilization · fraction"
			}
		]);
		for (let $$index_11 = 0, $$length = each_array_10.length; $$index_11 < $$length; $$index_11++) {
			let metric = each_array_10[$$index_11];
			$$renderer.push(`<tr><td>${escape_html(metric.label)}</td><!--[-->`);
			const each_array_11 = ensure_array_like(results);
			for (let $$index_10 = 0, $$length = each_array_11.length; $$index_10 < $$length; $$index_10++) {
				let r = each_array_11[$$index_10];
				$$renderer.push(`<td>${escape_html(["slotAdherence", "utilization"].includes(metric.key) ? (Number(r[metric.key]) * 100).toFixed(1) + "%" : Number(r[metric.key]).toFixed([
					"meanWait",
					"p50",
					"p90",
					"walkinP90",
					"orderToHandover",
					"preBreakWork"
				].includes(metric.key) ? 1 : 0))}</td>`);
			}
			$$renderer.push(`<!--]--></tr>`);
		}
		$$renderer.push(`<!--]--></tbody></table></div> `);
		if (batches.length > 1) $$renderer.push(`<!--[0--><p class="notice">${escape_html(batches.length)} seeds computed. Full per-seed outcomes are included in the export; the table shows
      seed ${escape_html(computedInput.seed)}.</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map