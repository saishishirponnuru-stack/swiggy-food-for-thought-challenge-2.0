import { n as requireUser, r as rpc } from "./api.js";
// src/lib/server/operations.ts
async function operations(locals, roles = ["manager", "operator"]) {
	requireUser(locals, roles);
	const [{ data: orders }, { data: jobs }, { data: items }, { data: stations }, { data: vendor }, { data: feedback }] = await Promise.all([
		locals.supabase.from("orders").select("*").eq("vendor_id", locals.vendor).neq("status", "HELD").order("recorded_at", { ascending: false }).limit(200),
		locals.supabase.from("preparation_jobs").select("*"),
		locals.supabase.from("menu_items").select("*").neq("category", "QA").eq("vendor_id", locals.vendor).order("sort"),
		locals.supabase.from("stations").select("*"),
		locals.supabase.from("vendors").select("*").eq("id", locals.vendor).single(),
		locals.supabase.from("feedback").select("*").order("created_at", { ascending: false }).limit(50)
	]);
	const [{ data: batches }, clock] = await Promise.all([locals.supabase.from("food_batches").select("*").eq("vendor_id", locals.vendor).order("collection_start", { ascending: false }), rpc(locals, "clock")]);
	const [{ data: campaigns }, { data: activeOrders }, { data: ledger }] = await Promise.all([
		locals.supabase.from("reward_campaigns").select("*").eq("vendor_id", locals.vendor),
		locals.supabase.from("orders").select("*").eq("vendor_id", locals.vendor).in("status", [
			"CONFIRMED",
			"ACCEPTED",
			"PREPARING",
			"READY"
		]).order("slot").limit(1e3),
		locals.supabase.from("stock_ledger").select("*").eq("vendor_id", locals.vendor).order("created_at", { ascending: false }).limit(30)
	]);
	const combined = [...new Map([...orders ?? [], ...activeOrders ?? []].map((order) => [order.id, order])).values()].sort((a, b) => (b.recorded_at ?? b.created_at).localeCompare(a.recorded_at ?? a.created_at));
	return {
		campaigns: campaigns ?? [],
		ledger: ledger ?? [],
		businessOrders: (orders ?? []).filter((o) => !o.internal_fixture),
		batches: batches ?? [],
		clock,
		orders: combined,
		jobs: jobs ?? [],
		items: items ?? [],
		stations: stations ?? [],
		outlet: vendor,
		feedback: feedback ?? []
	};
}
export { operations as t };

//# sourceMappingURL=operations.js.map