import { m as attr, o as ensure_array_like, y as escape_html } from "../../../../chunks/server2.js";
import { n as money, r as time } from "../../../../chunks/model.js";
import { n as foodImage } from "../../../../chunks/food.js";
import "../../../../chunks/navigation.js";
import { t as Live } from "../../../../chunks/Live.js";
// src/routes/food/drops/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		let busy = "";
		function status(drop) {
			return drop.cancelled_at ? "Cancelled" : new Date(drop.collection_end) <= new Date(data.clock.now) ? "Ended" : drop.paused ? "Paused" : drop.remaining <= 0 ? "Sold out" : drop.release_at && new Date(drop.release_at) > new Date(data.clock.now) ? "Coming soon" : drop.slots.length ? "Available now" : "No compatible window";
		}
		$$renderer.push(`<section class="page"><p class="eyebrow">CAMPUS DROPS · SMALL BATCHES</p> <div class="section-heading"><h1>Fresh from the kitchen.<br/>Worth a little planning.</h1> `);
		Live($$renderer, {});
		$$renderer.push(`<!----></div> <p class="muted">Scheduled fictional batches, real remaining portions. Each collection still passes stock and
    kitchen admission checks.</p> <p class="notice">One portion per checkout. Payments are simulated. Cancel before preparation for a full simulated
    refund. Walk-in allocation stays protected.</p> <a class="text-link"${attr("href", data.past ? "/food/drops" : "/food/drops?view=past")}>${escape_html(data.past ? "Current campaigns" : "Past campaigns")} →</a> `);
		if (data.past) $$renderer.push(`<!--[0--><h2>Past campaigns</h2>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="food-grid">`);
		const each_array = ensure_array_like(data.drops);
		if (each_array.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let drop = each_array[$$index];
				$$renderer.push(`<article class="drop-card panel"><img${attr("src", foodImage(drop.item.image))} width="480" height="360"${attr("alt", drop.item.name)} loading="lazy"/> <div class="section-heading"><span class="status-pill">${escape_html(status(drop))}</span><strong>${escape_html(money(drop.item.price))}</strong></div> <h2>${escape_html(drop.title === "Demo · fresh snack batch" ? "Fresh afternoon snack batch" : drop.title)}</h2> <p>${escape_html(drop.item.name.replace(/^Demo · /, ""))}</p> <p>Collect ${escape_html(new Date(drop.collection_start).toLocaleDateString("en-IN", {
					timeZone: "Asia/Kolkata",
					day: "numeric",
					month: "short"
				}))} · ${escape_html(time(drop.collection_start))}–${escape_html(time(drop.collection_end))}</p> <p><strong>${escape_html(drop.remaining)} portions left</strong><small>· ${escape_html(drop.confirmed_portions)} reserved of ${escape_html(drop.quantity_cap)}</small></p> `);
				if (drop.release_at && status(drop) === "Coming soon") $$renderer.push(`<!--[0--><p>Opens ${escape_html(time(drop.release_at))}</p>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
				if (status(drop) === "Available now") $$renderer.push(`<!--[0--><button class="primary full"${attr("disabled", busy === drop.id, true)}>Reserve one portion</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
				if (![
					"Ended",
					"Cancelled",
					"Sold out"
				].includes(status(drop))) $$renderer.push(`<!--[0--><button class="secondary full"${attr("disabled", busy === drop.id, true)}>${escape_html(drop.reminder ? "Remove reminder" : "Remind me in the app")}</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></article>`);
			}
		} else $$renderer.push(`<!--[!--><div class="empty"><h2>The next drop is still in the kitchen.</h2> <p>There are no recent merchant batches.</p> <a class="secondary" href="/explore">Explore the everyday menu</a></div>`);
		$$renderer.push(`<!--]--></div></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map