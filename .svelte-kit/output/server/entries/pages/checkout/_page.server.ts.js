import { t as getCart } from "../../../chunks/cart.js";
import { r as rpc } from "../../../chunks/api.js";
import { redirect } from "@sveltejs/kit";
// src/routes/checkout/+page.server.ts
async function load(event) {
	if (!event.locals.user) redirect(303, "/login?next=" + encodeURIComponent("/checkout" + event.url.search));
	const data = await getCart(event.locals);
	const lines = data.cart.map((l) => ({
		item_id: l.item_id,
		quantity: l.quantity,
		price: l.currentPrice,
		options: l.options ?? []
	}));
	const code = event.url.searchParams.get("group");
	const group = code ? await rpc(event.locals, "group_get", { code }) : null;
	let slots = lines.length ? await rpc(event.locals, "offers", { lines }) : [];
	if (group) slots = slots.filter((s) => Math.abs(new Date(s).getTime() - new Date(group.preferred_slot).getTime()) <= 3e5);
	return {
		...data,
		slots,
		group,
		rewards: await rpc(event.locals, "rewards"),
		serverTime: (await rpc(event.locals, "clock")).now
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map