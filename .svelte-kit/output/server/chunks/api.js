import { error } from "@sveltejs/kit";
// src/lib/domain/errors.ts
var messages = {
	GROUP_WINDOW_RANGE: "Choose a new collection time. Invitations need a time 10 minutes to 2 hours from the campus clock.",
	GROUP_NOT_FOUND_OR_EXPIRED: "This invitation has expired or is no longer available. Ask your friend for a new one.",
	GROUP_MEMBERSHIP_REQUIRED: "Join this invitation to see your group.",
	GROUP_WINDOW_INCOMPATIBLE: "Choose a collection time within five minutes of your group’s preference.",
	INVALID_INVITATION: "Paste the 16-character invitation code or the private invitation link.",
	CLOSED: "The canteen is closed at that time. Choose a collection during opening hours.",
	OUTLET_PAUSED: "The canteen has paused new orders. Please check again shortly.",
	OUT_OF_STOCK: "This food is no longer available in that quantity. Please update your cart.",
	ITEM_UNAVAILABLE: "This food is currently unavailable. Choose another item.",
	PRICE_CHANGED: "A price has changed. Review your cart and accept the updated bill.",
	CAPACITY_FULL: "The kitchen is full for that time. Choose a later available collection.",
	COUNTER_FULL: "Collection is full at that time. Choose another available window.",
	INVALID_WINDOW: "That collection time is no longer available. Choose a fresh window.",
	STATION_PAUSED: "A preparation station is paused. Try another dish or a later window.",
	EXPIRED: "Your checkout hold expired. Review your cart and choose a new collection.",
	REORDER_ITEM_UNAVAILABLE: "Part of this order is unavailable. Choose alternatives from the current menu.",
	INVALID_PICKUP_CREDENTIAL: "We couldn’t find that pickup pass. Check the code and counter.",
	ALREADY_COLLECTED: "This order has already been collected. Do not hand it over again.",
	PICKUP_EXPIRED: "This pickup pass has expired. Ask the canteen manager for help.",
	NOT_READY: "This order is not ready for collection yet.",
	READY_HOLD_EXCEEDED: "The collection hold has ended. Ask the manager to resolve this order.",
	PREPARATION_NOT_DUE: "Preparation is not due yet. Follow the booked preparation time.",
	READY_TOO_EARLY: "It is too early to mark this order ready. Follow the collection policy.",
	CAPACITY_COMMITTED: "These resources are already committed. Keep enough capacity for existing orders.",
	DROP_SOLD_OUT: "This batch has sold out. Explore the regular menu.",
	BATCH_UNAVAILABLE: "This batch is no longer available.",
	DROP_WINDOW: "Choose a collection within this batch’s available window.",
	INVALID_CUSTOMIZATION: "Some food choices are no longer available. Review the item options.",
	REWARDS_BALANCE: "Your available Campus credits have changed. Review the benefit before paying.",
	REWARDS_UNAVAILABLE: "This Campus benefit is no longer available for the order.",
	RATE_LIMIT: "Please wait a moment before trying again.",
	AUTH_REQUIRED: "Sign in to your campus account to continue.",
	INVALID_QUANTITY: "Choose a quantity between zero and ten."
};
function friendlyError(raw) {
	const code = raw.split(":")[0].trim();
	return messages[code] ?? (/SCOPE|PERMISSION|REQUIRED|OWNER/.test(code) ? "Your account does not have access to this action." : "We couldn’t complete that action. Refresh the page and try again.");
}
// src/lib/server/api.ts
function requireUser(locals, roles) {
	if (!locals.user) error(401, "Sign in to your local demo account.");
	if (roles && !roles.includes(locals.role ?? "")) error(403, "This account does not have permission.");
	return locals.user;
}
async function rpc(locals, action, payload = {}) {
	requireUser(locals);
	const { data, error: problem } = await locals.supabase.rpc("campus_api", {
		action,
		payload
	});
	if (problem) {
		console.warn("Campus operation rejected", {
			action,
			code: problem.message.split(":")[0].replace(/[^A-Z_]/g, "").slice(0, 60)
		});
		error(400, friendlyError(problem.message));
	}
	if (data?.error) error(400, friendlyError(data.error));
	return data;
}
async function body(event) {
	if (event.request.headers.get("origin") !== event.url.origin) error(403, "Request origin rejected.");
	const text = await event.request.text();
	if (text.length > 65536) error(413, "Request is too large.");
	try {
		return JSON.parse(text);
	} catch {
		error(400, "Invalid request.");
	}
}
export { requireUser as n, rpc as r, body as t };

//# sourceMappingURL=api.js.map