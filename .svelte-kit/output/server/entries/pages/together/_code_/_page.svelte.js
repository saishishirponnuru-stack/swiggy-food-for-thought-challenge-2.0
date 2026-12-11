import { m as attr, y as escape_html } from "../../../../chunks/server2.js";
import { r as time } from "../../../../chunks/model.js";
import "../../../../chunks/navigation.js";
import "../../../../chunks/index-server.js";
// src/routes/together/[code]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<section class="page narrow"><a class="text-link" href="/together">← Campus Together</a> <p class="eyebrow" style="margin-top:24px">YOUR PRIVATE LUNCH PLAN</p> <h1>Good company. Your own order.</h1> `);
		if (data.group) {
			$$renderer.push(`<!--[0--><section class="panel invite-card"><h2>Preferred collection: ${escape_html(time(data.group.preferred_slot))}</h2> <p class="group-stats"><span><strong>${escape_html(data.group.members)}</strong> joined · <strong>${escape_html(data.group.confirmed_members)}</strong> members have confirmed an order</span></p> <label class="field">Invitation code<input class="group-code" readonly=""${attr("value", data.code)} aria-label="Invitation code"/></label> <div class="actions"><button class="secondary">Copy invitation code</button><button class="secondary">Copy private link</button><button class="secondary">Share invitation</button></div> <p class="muted" style="font-size:.8rem;margin-top:16px">Expires ${escape_html(time(data.group.expires_at))} · Keep the invitation within your group.</p> <div class="notice">Joining reserves no food or collection capacity. Choose a compatible window and complete
        your own checkout. Friends cannot see your order, bill or pickup pass.</div> `);
			if (data.group.my_order) $$renderer.push(`<!--[0--><p>Your order ${escape_html(data.group.my_order.token)}: ${escape_html(data.group.my_order.status.toLowerCase())}</p>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="actions"><a class="primary"${attr("href", `/checkout?group=${data.code}`)}>Check my cart &amp; compatible slots</a><a class="secondary" href="/explore">Choose my food</a></div> <div class="cart-tools"><button class="text-link">Leave group</button>`);
			if (data.group.is_owner) $$renderer.push(`<!--[0--><button class="text-link">Close this invitation</button>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--><button class="text-link">Refresh group</button></div></section>`);
		} else if (data.invitationError) $$renderer.push(`<!--[1--><div class="empty warm-empty"><h2>This invitation is unavailable.</h2> <p>${escape_html(data.invitationError)}</p> <a class="secondary" href="/together">Start or join another group</a></div>`);
		else $$renderer.push(`<!--[-1--><form method="POST" class="panel invite-card"><h2>You’re invited to a campus break.</h2> <p>Join to see the preferred time. You’ll order and pay separately.</p> <button class="primary">Join this group</button></form>`);
		$$renderer.push(`<!--]-->`);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map