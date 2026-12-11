import { error } from "@sveltejs/kit";
import { t as operations } from "../../../../chunks/operations.js";
import { r as rpc } from "../../../../chunks/api.js";
// src/routes/partner/[section]/+page.server.ts
async function load({ locals, params }) {
	if (![
		"orders",
		"pos",
		"menu",
		"stock",
		"capacity",
		"drops",
		"rewards",
		"business",
		"settings"
	].includes(params.section)) error(404, "Workbench not found.");
	const [data, capacity] = await Promise.all([operations(locals), params.section === "capacity" ? rpc(locals, "capacity_summary") : Promise.resolve([])]);
	return {
		...data,
		capacity,
		section: params.section
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map