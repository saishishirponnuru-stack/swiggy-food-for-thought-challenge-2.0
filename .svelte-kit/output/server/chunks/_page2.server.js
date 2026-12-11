import { n as requireUser, r as rpc } from "./api.js";
import { error } from "@sveltejs/kit";
// src/routes/orders/[id]/+page.server.ts
async function load({ locals, params }) {
	const user = requireUser(locals, ["student"]);
	await rpc(locals, "sweep");
	const { data } = await locals.supabase.from("orders").select("*").eq("id", params.id).eq("user_id", user.id).single();
	if (!data) error(404, "Order not found.");
	return { order: data };
}
export { load as t };

//# sourceMappingURL=_page2.server.js.map