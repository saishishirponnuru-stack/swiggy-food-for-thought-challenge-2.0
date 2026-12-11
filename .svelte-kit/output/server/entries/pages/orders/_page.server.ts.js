import { n as requireUser, r as rpc } from "../../../chunks/api.js";
// src/routes/orders/+page.server.ts
async function load({ locals }) {
	const user = requireUser(locals, ["student"]);
	await rpc(locals, "sweep");
	let query = locals.supabase.from("orders").select("*").eq("user_id", user.id);
	if (!/^(phase2|qa-).*@campus\.test$/.test(user.email ?? "")) query = query.eq("internal_fixture", false);
	const { data, error } = await query.order("recorded_at", { ascending: false }).limit(100);
	if (error) throw error;
	const orders = data ?? [];
	const ids = [...new Set(orders.flatMap((o) => o.items.map((i) => i.item_id).filter((id) => !!id)))];
	const images = ids.length ? await locals.supabase.from("menu_items").select("id,image").in("id", ids) : { data: [] };
	return {
		orders,
		images: Object.fromEntries((images.data ?? []).map((i) => [i.id, i.image]))
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map