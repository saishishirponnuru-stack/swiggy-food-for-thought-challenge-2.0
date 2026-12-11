import { t as operations } from "../../../chunks/operations.js";
// src/routes/kitchen/+page.server.ts
async function load({ locals }) {
	return operations(locals, [
		"manager",
		"kitchen",
		"operator"
	]);
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map