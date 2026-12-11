import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { n as requireUser } from "../../../../chunks/api.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { error } from "@sveltejs/kit";
// src/lib/server/mcp/fixture.ts
/** Independent local fixture; never uses Swiggy-originated data or branding attribution. */
function fixtureServer() {
	const server = new McpServer({
		name: "campus-independent-food-fixture",
		version: "1.0.0"
	});
	server.registerTool("search_restaurants", {
		description: "Independent local fixture matching the documented read-only discovery schema.",
		inputSchema: {
			query: z.string().min(1).max(100),
			latitude: z.number().optional(),
			longitude: z.number().optional(),
			addressId: z.string().optional(),
			offset: z.number().optional()
		}
	}, async ({ query }) => {
		const restaurants = [{
			id: "fixture-city-kitchen",
			name: "Illustrative City Kitchen",
			cuisines: ["Andhra", "South Indian"],
			areaName: "Fictional locality",
			availabilityStatus: "OPEN"
		}].filter((r) => query.toLowerCase() === "food" || r.cuisines.join(" ").toLowerCase().includes(query.toLowerCase()) || r.name.toLowerCase().includes(query.toLowerCase()));
		return {
			content: [{
				type: "text",
				text: "Local fixture only. No live restaurant data."
			}],
			structuredContent: {
				success: true,
				data: {
					restaurants,
					dishes: [],
					query,
					hasMore: false,
					totalRestaurants: restaurants.length
				}
			}
		};
	});
	return server;
}
// src/routes/api/mcp-fixture/+server.ts
async function POST({ locals, request, url }) {
	requireUser(locals);
	const origin = request.headers.get("origin");
	if (origin && origin !== url.origin) error(403, "Origin rejected.");
	const server = fixtureServer(), transport = new WebStandardStreamableHTTPServerTransport({
		sessionIdGenerator: void 0,
		enableJsonResponse: true
	});
	await server.connect(transport);
	const response = await transport.handleRequest(request);
	const content = await response.arrayBuffer();
	await server.close();
	return new Response(content, {
		status: response.status,
		headers: response.headers
	});
}
function GET() {
	return new Response("Stateless fixture uses POST.", {
		status: 405,
		headers: { Allow: "POST" }
	});
}
export { GET, POST };

//# sourceMappingURL=_server.ts.js.map