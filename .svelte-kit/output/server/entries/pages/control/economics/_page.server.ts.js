import { n as requireUser } from "../../../../chunks/api.js";
// src/routes/control/economics/+page.server.ts
async function load({ locals }) {
	requireUser(locals, [
		"manager",
		"admin",
		"operator"
	]);
	return {};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map