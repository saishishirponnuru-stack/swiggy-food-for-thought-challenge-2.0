import { n as requireUser, r as rpc } from "../../../chunks/api.js";
// src/routes/display/+page.server.ts
async function load({ locals }) {
	requireUser(locals, [
		"display",
		"manager",
		"operator"
	]);
	return {
		tokens: await rpc(locals, "display"),
		fetched: (/* @__PURE__ */ new Date()).toISOString()
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map