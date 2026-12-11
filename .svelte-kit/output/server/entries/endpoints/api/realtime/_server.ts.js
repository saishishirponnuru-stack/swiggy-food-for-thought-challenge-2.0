import { t as config } from "../../../../chunks/config2.js";
import { n as requireUser } from "../../../../chunks/api.js";
// src/routes/api/realtime/+server.ts
async function GET({ locals }) {
	const user = requireUser(locals);
	const { data: { session } } = await locals.supabase.auth.getSession();
	const c = config();
	return Response.json({
		url: c.url,
		key: c.key,
		token: session?.access_token,
		topic: locals.vendor && locals.role !== "student" ? "vendor:" + locals.vendor : "user:" + user.id
	});
}
export { GET };

//# sourceMappingURL=_server.ts.js.map