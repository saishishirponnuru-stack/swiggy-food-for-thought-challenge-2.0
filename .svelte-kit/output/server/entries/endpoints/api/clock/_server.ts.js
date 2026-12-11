import { r as rpc } from "../../../../chunks/api.js";
// src/routes/api/clock/+server.ts
async function GET({ locals }) {
	return Response.json(await rpc(locals, "clock"), { headers: { "Cache-Control": "private, no-store" } });
}
export { GET };

//# sourceMappingURL=_server.ts.js.map