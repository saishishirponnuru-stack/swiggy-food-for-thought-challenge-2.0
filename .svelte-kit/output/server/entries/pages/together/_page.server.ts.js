import { n as requireUser, r as rpc } from "../../../chunks/api.js";
import { fail, isHttpError, redirect } from "@sveltejs/kit";
import { t as invitationCode } from "../../../chunks/invitations.js";
// src/routes/together/+page.server.ts
async function load({ locals }) {
	if (!locals.user) redirect(303, "/login?next=/together");
	requireUser(locals, ["student"]);
	return {
		clock: await rpc(locals, "clock"),
		...await rpc(locals, "group_options")
	};
}
var actions = {
	create: async ({ locals, request }) => {
		const f = await request.formData();
		let result;
		try {
			const slot = String(f.get("slot"));
			result = await rpc(locals, "group_create", { slot: /Z$|[+-]\d\d:\d\d$/.test(slot) ? slot : slot + ":00+05:30" });
		} catch (e) {
			return fail(400, { message: isHttpError(e) ? e.body.message : "Unable to create this group." });
		}
		redirect(303, `/together/${result.code}`);
	},
	join: async ({ locals, request }) => {
		const f = await request.formData(), code = invitationCode(String(f.get("code")));
		if (!code) return fail(400, { message: "Paste the 16-character code or your private invitation link." });
		try {
			await rpc(locals, "group_join", { code });
		} catch (e) {
			return fail(400, { message: isHttpError(e) ? e.body.message : "Unable to join this group." });
		}
		redirect(303, `/together/${code}`);
	}
};
export { actions, load };

//# sourceMappingURL=_page.server.ts.js.map