import { n as requireUser } from "../../../chunks/api.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { z } from "zod";
// src/lib/server/mcp/provider.ts
var envelope = z.object({
	success: z.literal(true),
	data: z.object({
		restaurants: z.array(z.object({
			id: z.string().optional(),
			name: z.string(),
			cuisines: z.array(z.string()),
			areaName: z.string().optional(),
			availabilityStatus: z.string().optional()
		})),
		dishes: z.array(z.unknown()),
		query: z.string()
	})
});
async function searchProvider(options) {
	if (options.provider === "authorized" && !options.token) throw Error("AUTHORIZED_ACCESS_REQUIRED");
	const endpoint = options.provider === "authorized" ? new URL("https://mcp.swiggy.com/food") : options.fixtureURL;
	const fetcher = async (input, init) => {
		const response = await (options.fetcher ?? fetch)(input, {
			...init,
			signal: AbortSignal.timeout(1e4)
		});
		if (response.status === 401) throw Error("AUTHENTICATION_REQUIRED");
		if (response.status === 403) throw Error("ACCESS_NOT_ALLOWLISTED");
		if (response.status === 429) throw Error(`RATE_LIMITED: retry after ${response.headers.get("Retry-After") ?? "provider interval"}`);
		return response;
	};
	const client = new Client({
		name: "campus-read-only-discovery",
		version: "1.0.0"
	});
	try {
		await client.connect(new StreamableHTTPClientTransport(endpoint, {
			fetch: fetcher,
			requestInit: options.token ? { headers: { Authorization: `Bearer ${options.token}` } } : void 0
		}));
		if (!(await client.listTools()).tools.some((t) => t.name === "search_restaurants")) throw Error("DISCOVERY_TOOL_UNAVAILABLE");
		const response = await client.callTool({
			name: "search_restaurants",
			arguments: { query: options.query }
		});
		if (response.isError) throw Error("PROVIDER_TOOL_ERROR");
		return {
			provider: options.provider,
			fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
			data: envelope.parse(response.structuredContent).data
		};
	} finally {
		await client.close();
	}
}
// src/routes/beyond-campus/+page.server.ts
async function load(event) {
	const query = (event.url.searchParams.get("query") ?? "").trim().slice(0, 100);
	if (!query) return {
		fixture: null,
		providerError: null,
		query
	};
	requireUser(event.locals);
	try {
		return {
			fixture: await searchProvider({
				provider: "fixture",
				query,
				fixtureURL: new URL("/api/mcp-fixture", event.url),
				fetcher: event.fetch
			}),
			providerError: null,
			query
		};
	} catch (e) {
		return {
			fixture: null,
			providerError: e.message,
			query
		};
	}
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map