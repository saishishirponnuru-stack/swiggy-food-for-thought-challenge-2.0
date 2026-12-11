import { n as requireUser, r as rpc } from "../../../chunks/api.js";
import { t as operating } from "../../../chunks/operating.js";
import { t as VENDOR } from "../../../chunks/model.js";
// src/routes/demo/+page.server.ts
async function load({ locals }) {
	requireUser(locals, ["operator"]);
	const [clock, v] = await Promise.all([rpc(locals, "clock"), locals.supabase.from("vendors").select("*").eq("id", VENDOR).single()]);
	if (!v.data) throw Error("Outlet unavailable");
	return {
		clock,
		status: operating(clock.now, v.data),
		preset: operating("2026-12-07T00:00:00+05:30", v.data).date
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map