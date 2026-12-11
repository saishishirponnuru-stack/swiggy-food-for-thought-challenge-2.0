import { m as attr, o as ensure_array_like, y as escape_html } from "../../../chunks/server2.js";
import { r as time } from "../../../chunks/model.js";
// src/routes/together/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, form } = $$props;
		$$renderer.push(`<section class="page narrow"><p class="eyebrow">CAMPUS TOGETHER</p> <h1>Your friends. Your break.</h1> <p class="muted">Pick a collection time, invite your people and order separately. Everyone keeps their own bill
    and pickup pass.</p> `);
		if (form?.message) $$renderer.push(`<!--[0--><p class="error" role="alert">${escape_html(form.message)}</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <div class="checkout-grid"><form class="panel" method="POST" action="?/create"><span class="step-label">01 · MAKE A PLAN</span> <h2>Start a lunch plan</h2> <label class="field">Preferred collection · Asia/Kolkata<select name="slot" required=""${attr("disabled", !data.options.length, true)}><!--[-->`);
		const each_array = ensure_array_like(data.options);
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let slot = each_array[$$index];
			$$renderer.option({ value: slot }, ($$renderer) => {
				$$renderer.push(`${escape_html(time(slot))}`);
			});
		}
		$$renderer.push(`<!--]--></select></label>`);
		if (!data.options.length) {
			$$renderer.push(`<!--[0--><p class="notice">No collection is open in the next two hours. `);
			if (data.operating?.next) $$renderer.push(`<!--[0-->Next operating
            window: ${escape_html(data.operating.next)}.`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> Invitations last one hour. <a href="/food/budget">Plan a meal for later</a>.</p>`);
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--> <p class="muted">Times follow the campus clock. Each person’s checkout still checks food and capacity.</p> <button class="primary full"${attr("disabled", !data.options.length, true)}>Create private invitation</button></form> <form class="panel" method="POST" action="?/join"><span class="step-label">02 · JOIN YOUR PEOPLE</span> <h2>Have an invitation?</h2> <label class="field">Private group code or link<input name="code" autocomplete="off" spellcheck="false" maxlength="2048" placeholder="Paste your code or private link" required=""/></label> <p class="muted">Paste exactly what your friend shared. Both codes and private invitation links work.</p> <button class="secondary full">Join friends</button></form></div> <aside class="notice">Joining doesn’t reserve food or guarantee a collection time. Only group counts and the preferred
    collection are shared.</aside></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map