import { n as requireUser, r as rpc } from "../../../../chunks/api.js";
import { redirect } from "@sveltejs/kit";
import { a as unitPrice, i as optionGroups, t as defaultOptions } from "../../../../chunks/food.js";
// src/routes/food/drops/+page.server.ts
async function load({ locals, url }) {
	if (!locals.user) redirect(303, "/login?next=/food/drops");
	requireUser(locals, ["student"]);
	const past = url.searchParams.get("view") === "past";
	const [batches, clock] = await Promise.all([rpc(locals, "drop_list", {
		view: past ? "past" : "current",
		campaign: url.searchParams.get("campaign")
	}), rpc(locals, "clock")]);
	return {
		drops: await Promise.all(batches.map(async (batch) => {
			const options = defaultOptions(batch.item), price = unitPrice(batch.item, options), units = 1 + optionGroups(batch.item).flatMap((g) => g.options).filter((o) => options.includes(o.id)).reduce((s, o) => s + (o.units ?? 0), 0);
			const remaining = Math.min(batch.remaining, Math.floor(Math.max(0, batch.item.stock - batch.item.walk_in_stock) / units));
			const offers = !batch.paused && !batch.cancelled_at && remaining > 0 && batch.item.active && new Date(batch.collection_end) > new Date(clock.now) && (!batch.release_at || new Date(batch.release_at) <= new Date(clock.now)) ? await rpc(locals, "offers", { lines: [{
				item_id: batch.item.id,
				quantity: 1,
				price,
				options
			}] }) : [];
			return {
				...batch,
				item: {
					...batch.item,
					price
				},
				remaining,
				slots: offers.filter((s) => new Date(s) >= new Date(batch.collection_start) && new Date(s) < new Date(batch.collection_end))
			};
		})),
		clock,
		past
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map