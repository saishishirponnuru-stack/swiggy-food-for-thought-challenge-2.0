import { r as rpc, t as body } from "../../../../chunks/api.js";
import { z } from "zod";
import { error } from "@sveltejs/kit";
import { t as getCart } from "../../../../chunks/cart.js";
// src/routes/api/cart/+server.ts
async function GET({ locals }) {
	const { cart, revision } = await getCart(locals);
	return Response.json(cart.map(({ item, ...line }) => ({
		...line,
		name: item.name,
		image: item.image
	})), { headers: { "X-Campus-Cart-Revision": String(revision) } });
}
async function POST(event) {
	const change = z.object({
		item_id: z.uuid(),
		delta: z.number().int().min(-10).max(10).refine((v) => v !== 0),
		options: z.array(z.string().min(1).max(60)).max(20).default([])
	});
	const parsed = z.union([
		change,
		z.object({
			request_id: z.uuid(),
			changes: z.array(change).min(1).max(20)
		}),
		z.object({
			request_id: z.uuid(),
			clear: z.literal(true)
		})
	]).safeParse(await body(event));
	if (!parsed.success) error(400, "Invalid cart update.");
	const payload = "item_id" in parsed.data ? {
		request_id: crypto.randomUUID(),
		changes: [parsed.data]
	} : parsed.data;
	await rpc(event.locals, "cart_update", payload);
	return GET(event);
}
export { GET, POST };

//# sourceMappingURL=_server.ts.js.map