import { n as requireUser } from "../../../chunks/api.js";
// src/routes/pickup-terminal/+page.server.ts
async function load({ locals }) {
	requireUser(locals, [
		"pickup",
		"manager",
		"operator"
	]);
	return {};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map