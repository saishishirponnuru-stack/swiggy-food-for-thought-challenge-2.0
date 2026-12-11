import { a as SUPABASE_URL, i as SUPABASE_ANON_KEY, t as DEMO_MODE } from "./private.js";
// src/lib/server/config.ts
function config() {
	const url = SUPABASE_URL ?? "http://127.0.0.1:56321";
	if (DEMO_MODE !== "true") throw new Error("This private prototype requires DEMO_MODE=true. Pilot mode is not implemented.");
	const host = new URL(url).hostname;
	if (!["localhost", "127.0.0.1"].includes(host)) throw new Error("Only dedicated local Supabase is permitted.");
	if (!SUPABASE_ANON_KEY) throw new Error("Local Supabase is not configured. Follow README setup.");
	return {
		url,
		key: SUPABASE_ANON_KEY
	};
}
export { config as t };

//# sourceMappingURL=config2.js.map