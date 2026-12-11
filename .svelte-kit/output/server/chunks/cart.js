import { n as requireUser } from "./api.js";
import { a as unitPrice } from "./food.js";
// src/lib/server/cart.ts
async function getCart(locals) {
	requireUser(locals, ["student"]);
	const { data: cart, error } = await locals.supabase.from("carts").select("lines,revision").maybeSingle();
	if (error) throw error;
	const lines = cart?.lines ?? [];
	const ids = [...new Set(lines.map((l) => l.item_id))];
	const { data: items, error: problem } = ids.length ? await locals.supabase.from("menu_items").select("*").in("id", ids) : {
		data: [],
		error: null
	};
	if (problem) throw problem;
	return {
		revision: cart?.revision ?? 0,
		cart: lines.map((l) => {
			const item = items?.find((i) => i.id === l.item_id);
			return {
				...l,
				item,
				currentPrice: item ? unitPrice(item, l.options) : l.price
			};
		}).filter((l) => l.item),
		items: items ?? []
	};
}
export { getCart as t };

//# sourceMappingURL=cart.js.map