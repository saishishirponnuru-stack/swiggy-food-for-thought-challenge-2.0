import { n as requireUser, r as rpc } from "../../../chunks/api.js";
// src/routes/control/+page.server.ts
async function load({ locals }) {
	requireUser(locals, ["admin", "operator"]);
	const [aggregate, overview, capacity] = await Promise.all([
		rpc(locals, "control"),
		rpc(locals, "campus_overview"),
		rpc(locals, "capacity_summary")
	]);
	return {
		aggregate,
		overview,
		capacity
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map