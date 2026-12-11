import { _ as run, m as attr, o as ensure_array_like, y as escape_html } from "../../../chunks/server2.js";
import { n as money } from "../../../chunks/model.js";
import "../../../chunks/navigation.js";
import "../../../chunks/index-server.js";
import { t as CapacitySnapshot } from "../../../chunks/CapacitySnapshot.js";
// src/lib/components/CampusControls.svelte
function CampusControls($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { overview } = $$props;
		const first = run(() => overview.vendors.find((v) => v.id === "10000000-0000-4000-8000-000000000001") ?? overview.vendors[0]);
		let vendorId = first.id;
		let counter = first.counter_name;
		let open = first.open_minute;
		let close = first.close_minute;
		let days = first.working_days.join(",");
		let holidays = first.holidays.join(",");
		let breaks = run(() => structuredClone(overview.campus.breaks));
		let reason = "";
		function choose(event) {
			const v = overview.vendors.find((v) => v.id === event.currentTarget.value);
			counter = v.counter_name;
			open = v.open_minute;
			close = v.close_minute;
			days = v.working_days.join(",");
			holidays = v.holidays.join(",");
		}
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="panel"><h2>Campus configuration</h2> <p class="muted">Illustrative schedule and counter details. Server checks protect existing commitments. Every
    change records your reason.</p> <form><label class="field">Outlet`);
		$$renderer.select({
			value: vendorId,
			onchange: choose
		}, ($$renderer) => {
			$$renderer.push(`<!--[-->`);
			const each_array = ensure_array_like(overview.vendors);
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let v = each_array[$$index];
				$$renderer.option({ value: v.id }, ($$renderer) => {
					$$renderer.push(`${escape_html(v.name)}`);
				});
			}
			$$renderer.push(`<!--]-->`);
		});
		$$renderer.push(`</label> <div class="form-grid"><label class="field">Pickup counter<input${attr("value", counter)} required="" maxlength="40"/></label><label class="field">Opening · minutes after midnight<input type="number" min="0" max="1439"${attr("value", open)} required=""/></label><label class="field">Closing · minutes after midnight<input type="number" min="1" max="1440"${attr("value", close)} required=""/></label><label class="field">Working ISO weekdays · comma separated<input${attr("value", days)} pattern="[1-7](,[1-7])*" required=""/></label><label class="field">Holiday dates · YYYY-MM-DD, comma separated<input${attr("value", holidays)}/></label></div> <h3>Illustrative break windows</h3> <!--[-->`);
		const each_array_1 = ensure_array_like(breaks);
		for (let index = 0, $$length = each_array_1.length; index < $$length; index++) {
			let b = each_array_1[index];
			$$renderer.push(`<div class="option-editor"><label class="field">Break name<input${attr("value", b.label)} required="" maxlength="50"/></label><label class="field">Start minute<input type="number" min="0" max="1439"${attr("value", b.start)} required=""/></label><label class="field">End minute<input type="number" min="1" max="1440"${attr("value", b.end)} required=""/></label><button type="button" class="secondary">Remove break</button></div>`);
		}
		$$renderer.push(`<!--]--><button type="button" class="secondary"${attr("disabled", breaks.length >= 10, true)}>Add break</button><label class="field">Reason for configuration change<input${attr("value", reason)} minlength="5" maxlength="200" required=""/></label><button class="primary"${attr("disabled", reason.trim().length < 5, true)}>Save campus schedule</button></form></div> <div class="panel"><h2>Station capacity</h2> <p>Existing active allocations cannot be removed. A protected walk-in resource stays outside
    digital admission.</p> <!--[-->`);
		const each_array_2 = ensure_array_like(overview.stations.filter((s) => s.vendor_id === vendorId));
		for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
			let station = each_array_2[$$index_2];
			$$renderer.push(`<form class="option-editor"><strong>${escape_html(station.id)}</strong><label class="field">Total resources<input type="number" min="1" max="20"${attr("value", station.parallel)} required=""/></label><label class="field">Protected walk-in<input type="number" min="0"${attr("max", station.parallel - 1)}${attr("value", station.walk_in)} required=""/></label><button class="secondary"${attr("disabled", reason.trim().length < 5, true)}>Save ${escape_html(station.id)} capacity</button></form>`);
		}
		$$renderer.push(`<!--]--> <p class="muted">Uses the reason above.</p></div> <div class="panel"><h2>Membership overview</h2> <div class="metric-row"><!--[-->`);
		const each_array_3 = ensure_array_like(overview.roles);
		for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
			let role = each_array_3[$$index_3];
			$$renderer.push(`<div><strong>${escape_html(role.members)}</strong><span>${escape_html(role.role)}</span></div>`);
		}
		$$renderer.push(`<!--]--></div> <p class="muted">Fictional member references. Administrator and demo-operator grants remain protected
    provisioning operations.</p> <div class="table-wrap"><table><thead><tr><th>Member reference</th><th>Authorized role</th><th>Change</th></tr></thead><tbody><!--[-->`);
		const each_array_4 = ensure_array_like(overview.members.filter((member) => !["admin", "operator"].includes(member.role)));
		for (let $$index_5 = 0, $$length = each_array_4.length; $$index_5 < $$length; $$index_5++) {
			let member = each_array_4[$$index_5];
			$$renderer.push(`<tr><td>${escape_html(member.user_id.slice(0, 8))}…</td><td>`);
			$$renderer.select({
				"aria-label": `Role for member ${member.user_id.slice(0, 8)}`,
				value: member.role
			}, ($$renderer) => {
				$$renderer.push(`<!--[-->`);
				const each_array_5 = ensure_array_like([
					"student",
					"manager",
					"kitchen",
					"pickup",
					"display"
				]);
				for (let $$index_4 = 0, $$length = each_array_5.length; $$index_4 < $$length; $$index_4++) {
					let role = each_array_5[$$index_4];
					$$renderer.option({}, ($$renderer) => {
						$$renderer.push(`${escape_html(role)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			});
			$$renderer.push(`</td><td><button class="secondary"${attr("disabled", reason.trim().length < 5, true)}>Review role change</button></td></tr>`);
		}
		$$renderer.push(`<!--]--></tbody></table></div> <p class="muted">Uses the reason above and the selected campus outlet. Existing accounts and order history are
    retained.</p></div> <div class="panel"><h2>Campus issues</h2> `);
		const each_array_6 = ensure_array_like(overview.issues);
		if (each_array_6.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
				let issue = each_array_6[$$index_6];
				$$renderer.push(`<article class="notification"><strong>Order ${escape_html(issue.token)} · ${escape_html(issue.resolved ? "Resolved" : "Open")}</strong> <p>${escape_html(issue.message)}</p> `);
				if (!issue.resolved) $$renderer.push(`<!--[0--><button class="secondary"${attr("disabled", reason.trim().length < 5, true)}>Resolve issue</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></article>`);
			}
		} else $$renderer.push(`<!--[!--><p>No issues recorded.</p>`);
		$$renderer.push(`<!--]--></div> <section class="panel"><h2>Rewards funding oversight</h2> <!--[-->`);
		const each_array_7 = ensure_array_like(overview.rewards);
		for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
			let campaign = each_array_7[$$index_7];
			$$renderer.push(`<h3>${escape_html(campaign.title)}</h3> <p>${escape_html(campaign.active ? "Active" : "Paused")} · ${escape_html(campaign.issued)} credits issued from a ${escape_html(campaign.funding_limit)}-credit
      fictional fund.</p>`);
		}
		$$renderer.push(`<!--]--> <p class="muted">Managers control campaign terms in the partner workbench. Student balances and spending
    histories are not exposed here.</p></section> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
	});
}
// src/routes/control/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<section class="ops-page"><p class="eyebrow">CAMPUS CONTROL · AGGREGATE DEMO DATA</p> <h1>A view of the campus rhythm.</h1> <div class="metric-row"><div class="panel"><strong>${escape_html(data.aggregate.orders)}</strong><span>Recorded demo orders</span></div> <div class="panel"><strong>${escape_html(data.aggregate.completed)}</strong><span>Collected orders</span></div> <div class="panel"><strong>${escape_html(money(data.aggregate.gov))}</strong><span>Paid demo GOV · not revenue</span></div></div> <div class="panel"><h2>Issues recorded: ${escape_html(data.aggregate.issues)}</h2> <p>This view exposes campus aggregates. Student spending histories and payment details are
      restricted to their owners and authorized outlet operations.</p> <p class="notice">All data belongs to the fictional local environment. No actual campus throughput, queue
      reduction or waste savings have been measured.</p></div> <div class="actions"><a class="secondary" href="/campus">Campus context</a><a class="secondary" href="/control/economics">Business assumptions</a><a class="secondary" href="/twin">Explore the process twin</a></div> `);
		CapacitySnapshot($$renderer, { rows: data.capacity });
		$$renderer.push(`<!---->`);
		CampusControls($$renderer, { overview: data.overview });
		$$renderer.push(`<!----></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map