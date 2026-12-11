import { m as attr, o as ensure_array_like, t as attr_class, y as escape_html } from "../../../chunks/server2.js";
import "../../../chunks/index-server.js";
import "../../../chunks/navigation.js";
// src/lib/components/AccountPreferences.svelte
function AccountPreferences($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { preferences } = $$props;
		let reminders = false;
		let minutes = 20;
		let dietary = "all";
		$$renderer.push(`<section class="panel"><h2>Your kind of break.</h2> <form><label class="field">Usual break length · minutes<input type="number" min="5" max="90"${attr("value", minutes)} required=""/></label><label class="field">Food preference`);
		$$renderer.select({ value: dietary }, ($$renderer) => {
			$$renderer.option({ value: "all" }, ($$renderer) => {
				$$renderer.push(`All food`);
			});
			$$renderer.option({ value: "veg" }, ($$renderer) => {
				$$renderer.push(`Vegetarian`);
			});
			$$renderer.option({ value: "egg" }, ($$renderer) => {
				$$renderer.push(`Includes egg`);
			});
			$$renderer.option({ value: "nonveg" }, ($$renderer) => {
				$$renderer.push(`Non vegetarian`);
			});
		});
		$$renderer.push(`</label><label><input type="checkbox"${attr("checked", reminders, true)}/> Opt in to in-app ready reminders</label> <p class="muted">No push notifications, emails or texts are sent. Ready messages appear in this account.</p> <button class="secondary">Save preferences</button></form> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
// src/lib/components/Notifications.svelte
function Notifications($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { notifications } = $$props;
		$$renderer.push(`<section class="panel" id="notifications"><div class="section-heading"><h2>Your updates</h2> <button class="text-link">Mark all as read</button></div> <ul class="notification-list">`);
		const each_array = ensure_array_like(notifications);
		if (each_array.length !== 0) {
			$$renderer.push("<!--[-->");
			for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
				let notification = each_array[$$index];
				$$renderer.push(`<li${attr_class("", void 0, { "unread": !notification.read_at })}><a${attr("href", notification.link ?? (notification.order_id ? "/orders/" + notification.order_id : "/profile"))}><strong>${escape_html(notification.message)}</strong><small>${escape_html(new Date(notification.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }))}</small></a>`);
				if (!notification.read_at) $$renderer.push(`<!--[0--><button class="text-link"${attr("aria-label", `Mark update as read: ${notification.message}`)}>Mark read</button>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></li>`);
			}
		} else $$renderer.push(`<!--[!--><li><p>No updates yet. Order and opted-in reminder activity will appear here.</p></li>`);
		$$renderer.push(`<!--]--></ul> `);
		$$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></section>`);
	});
}
// src/routes/profile/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<section class="page narrow"><p class="eyebrow">YOUR CAMPUS</p> <h1>A little more you.</h1> `);
		if (data.user) {
			$$renderer.push(`<!--[0--><div class="panel"><h2>${escape_html(data.user.email)}</h2> <p>ANITS fictional campus model · ${escape_html(data.role)} membership</p> <p class="muted">Institutional verification is simulated. No affiliation or endorsement is implied.</p> <div class="actions">`);
			if (data.role === "student") $$renderer.push(`<!--[0--><a class="secondary" href="/rewards">Student Rewards</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <a class="primary" href="/orders">Your orders</a>`);
			if ([
				"manager",
				"kitchen",
				"pickup",
				"admin",
				"operator",
				"display"
			].includes(data.role ?? "")) $$renderer.push(`<!--[0--><a class="secondary"${attr("href", data.role === "kitchen" ? "/kitchen" : data.role === "pickup" ? "/pickup-terminal" : data.role === "display" ? "/display" : data.role === "admin" ? "/control" : "/partner/orders")}>Open your workbench</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <form method="POST" action="?/logout"><button class="secondary">Sign out</button></form></div></div> `);
			if (data.role === "student") {
				$$renderer.push(`<!--[0--><div class="actions" style="margin-bottom:24px"><a class="secondary" href="/explore?saved=1">Saved favourites</a><a class="secondary" href="/together">Campus Together</a></div> `);
				AccountPreferences($$renderer, { preferences: data.preferences });
				$$renderer.push(`<!---->`);
				Notifications($$renderer, { notifications: data.notifications });
				$$renderer.push(`<!---->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
			if (data.role === "operator") $$renderer.push(`<!--[0--><a class="secondary" href="/demo">Private demo clock</a>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		} else $$renderer.push(`<!--[-1--><div class="empty"><h2>Make the most of your break.</h2> <p>Sign in to order from the fictional campus menu and keep your pickup passes together.</p> <a class="primary" href="/login">Sign in to campus</a></div>`);
		$$renderer.push(`<!--]--></section>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map