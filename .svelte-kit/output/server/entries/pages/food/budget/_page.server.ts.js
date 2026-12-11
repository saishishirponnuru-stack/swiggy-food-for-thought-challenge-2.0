import { t as VENDOR } from "../../../../chunks/model.js";
// src/routes/food/budget/+page.server.ts
async function load({ locals }) {
	const { data, error } = await locals.supabase.from("menu_items").select("*").eq("vendor_id", VENDOR).eq("internal_fixture", false).eq("active", true).order("sort");
	if (error) throw error;
	return { items: data };
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map