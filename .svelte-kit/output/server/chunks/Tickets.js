import { i as derived, m as attr, o as ensure_array_like, t as attr_class, y as escape_html } from "./server2.js";
import { r as time } from "./model.js";
import "./navigation.js";
import "./index-server.js";
// src/lib/components/Tickets.svelte
function Tickets($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { orders, jobs, kitchen = false, canResolve = false, clock } = $$props;
		let station = "all";
		let filter = "all";
		const active = derived(() => orders.filter((o) => [
			"CONFIRMED",
			"ACCEPTED",
			"PREPARING",
			"READY"
		].includes(o.status) && true).toSorted((a, b) => a.slot.localeCompare(b.slot)));
		$$renderer.push(`<div class="ticket-filters"><label class="field">Order state`);
		$$renderer.select({ value: filter }, ($$renderer) => {
			$$renderer.option({ value: "all" }, ($$renderer) => {
				$$renderer.push(`All active orders`);
			});
			$$renderer.option({ value: "CONFIRMED" }, ($$renderer) => {
				$$renderer.push(`Awaiting acceptance`);
			});
			$$renderer.option({ value: "ACCEPTED" }, ($$renderer) => {
				$$renderer.push(`Accepted`);
			});
			$$renderer.option({ value: "PREPARING" }, ($$renderer) => {
				$$renderer.push(`Preparing`);
			});
			$$renderer.option({ value: "READY" }, ($$renderer) => {
				$$renderer.push(`Ready`);
			});
			$$renderer.option({ value: "delayed" }, ($$renderer) => {
				$$renderer.push(`Delayed`);
			});
		});
		$$renderer.push(`</label> `);
		if (kitchen) {
			$$renderer.push(`<!--[0--><label class="field">Station`);
			$$renderer.select({ value: station }, ($$renderer) => {
				$$renderer.option({ value: "all" }, ($$renderer) => {
					$$renderer.push(`All stations`);
				});
				$$renderer.push(`<!--[-->`);
				const each_array = ensure_array_like([...new Set(jobs.map((j) => j.station))]);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let s = each_array[$$index];
					$$renderer.option({ value: s }, ($$renderer) => {
						$$renderer.push(`${escape_html(s)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			});
			$$renderer.push(`</label>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--><span>${escape_html(active().length)} active tickets · earliest collection first</span></div> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="tickets">`);
		const each_array_1 = ensure_array_like(active());
		if (each_array_1.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index_3 = 0, $$length = each_array_1.length; $$index_3 < $$length; $$index_3++) {
				let order = each_array_1[$$index_3];
				$$renderer.push(`<article${attr_class("ticket", void 0, { "late": order.delayed })}><header><div><span class="token">${escape_html(order.token)}</span> <p style="margin:4px 0 0">${escape_html(order.channel === "walkin" ? "Walk-in" : "Campus pickup")} · ${escape_html(time(order.slot))}</p> `);
				if (clock) $$renderer.push(`<!--[0--><small>${escape_html(Math.ceil((new Date(order.slot).getTime() - new Date(clock.now).getTime()) / 6e4) >= 0 ? "Due in " + Math.ceil((new Date(order.slot).getTime() - new Date(clock.now).getTime()) / 6e4) + " min" : "Past collection estimate")}</small>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></div> <span class="status-pill">${escape_html(order.status)}</span></header> <section><ul><!--[-->`);
				const each_array_2 = ensure_array_like(order.items);
				for (let index = 0, $$length = each_array_2.length; index < $$length; index++) {
					let item = each_array_2[index];
					$$renderer.push(`<li><strong>${escape_html(item.quantity)} × ${escape_html(item.name)}</strong> `);
					if (item.option_names?.length) $$renderer.push(`<!--[0--><small class="ticket-options">${escape_html(item.option_names.join(" · "))}</small>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></li>`);
				}
				$$renderer.push(`<!--]--></ul> `);
				if (order.delayed) $$renderer.push(`<!--[0--><p class="notice">Delay flagged · visible in order tracking</p>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
				if (order.status === "PREPARING") {
					$$renderer.push(`<!--[0--><p class="eyebrow">PREPARATION TASKS</p> <!--[-->`);
					const each_array_3 = ensure_array_like(jobs.filter((j) => j.order_id === order.id));
					for (let $$index_2 = 0, $$length = each_array_3.length; $$index_2 < $$length; $$index_2++) {
						let job = each_array_3[$$index_2];
						$$renderer.push(`<button${attr_class("job-button", void 0, { "done": job.done })}${attr("disabled", true, true)}>${escape_html(job.done ? "✓" : "○")}
              ${escape_html(job.quantity)} × ${escape_html(job.name)}<small>· ${escape_html(job.station)}</small></button>`);
					}
					$$renderer.push(`<!--]-->`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
				if (order.status !== "READY") $$renderer.push(`<!--[0--><button class="primary"${attr("disabled", true, true)}>${escape_html(order.status === "CONFIRMED" ? "Accept order" : order.status === "ACCEPTED" ? "Start preparation" : "Mark ready for pickup")}</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
				if (canResolve && ["PREPARING", "READY"].includes(order.status)) $$renderer.push(`<!--[0--><button class="secondary"${attr("disabled", true, true)}>Discard &amp; simulate refund · no restock</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--><button class="secondary"${attr("disabled", true, true)}>${escape_html(order.delayed ? "Clear delay flag" : "Flag a delay")}</button></section></article>`);
			}
		} else $$renderer.push(`<!--[!--><div class="empty" style="grid-column:1/-1"><h2>The kitchen has a moment.</h2> <p>Confirmed orders will appear here as students complete demo checkout.</p></div>`);
		$$renderer.push(`<!--]--></div>`);
	});
}
export { Tickets as t };

//# sourceMappingURL=Tickets.js.map