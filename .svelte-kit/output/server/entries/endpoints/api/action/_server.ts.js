import { r as rpc, t as body } from "../../../../chunks/api.js";
import { z } from "zod";
import { error } from "@sveltejs/kit";
import { createHmac } from "node:crypto";
import { n as DEMO_PAYMENT_SECRET } from "../../../../chunks/private.js";
// src/lib/server/payments/demo.ts
function signDemoPayment(actor, order, outcome, tender = "demo") {
	if (!DEMO_PAYMENT_SECRET || DEMO_PAYMENT_SECRET.length < 64) throw Error("Demo payment signing key is not configured. Run local setup.");
	return createHmac("sha256", DEMO_PAYMENT_SECRET).update(`campus-demo-v1:${actor}:${order}:${outcome}:${tender}`).digest("hex");
}
// src/routes/api/action/+server.ts
var actions = z.enum([
	"reserve",
	"pay",
	"cancel",
	"advance",
	"job",
	"delay",
	"pass",
	"feedback",
	"lookup",
	"redeem",
	"stock",
	"menu",
	"station",
	"settings",
	"offers",
	"demo_clock",
	"group_create",
	"group_join",
	"group_order",
	"batch_create",
	"batch_pause",
	"drop_order",
	"favourite",
	"preferences",
	"reorder",
	"menu_import",
	"dispose",
	"group_leave",
	"group_close",
	"rewards_claim",
	"rewards",
	"reward_campaign",
	"demo_scenario",
	"batch_cancel",
	"menu_save",
	"campus_settings",
	"campus_capacity",
	"campus_role",
	"merchant_issue",
	"issue_resolve",
	"notification_read",
	"preference_details",
	"drop_remind"
]);
var requests = /* @__PURE__ */ new Map();
async function POST(event) {
	const input = await body(event);
	const parsed = z.object({
		action: actions,
		payload: z.record(z.string(), z.unknown())
	}).safeParse(input);
	if (!parsed.success) error(400, "Invalid operation.");
	const key = event.locals.user?.id ?? event.getClientAddress(), now = Date.now();
	for (const [id, value] of requests) if (now - value.start > 6e4) requests.delete(id);
	const limit = requests.get(key) ?? {
		start: now,
		count: 0
	};
	limit.count++;
	requests.set(key, limit);
	if (limit.count > 60) error(429, "Too many requests. Wait one minute before retrying.");
	if (parsed.data.action === "pay") {
		if (!event.locals.user) error(401, "Sign in to simulate payment.");
		const tender = event.locals.role === "student" ? "demo" : String(parsed.data.payload.tender ?? "");
		parsed.data.payload = {
			...parsed.data.payload,
			tender,
			signature: signDemoPayment(event.locals.user.id, String(parsed.data.payload.order_id), String(parsed.data.payload.outcome), tender)
		};
	}
	return Response.json(await rpc(event.locals, parsed.data.action, parsed.data.payload));
}
export { POST };

//# sourceMappingURL=_server.ts.js.map