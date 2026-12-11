import { n as requireUser, r as rpc } from "../../../chunks/api.js";
import { redirect } from "@sveltejs/kit";
// src/routes/rewards/+page.server.ts
async function load({ locals }) {
	if (!locals.user) redirect(303, "/login?next=/rewards");
	requireUser(locals, ["student"]);
	return {
		rewards: await rpc(locals, "rewards"),
		clock: await rpc(locals, "clock")
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map