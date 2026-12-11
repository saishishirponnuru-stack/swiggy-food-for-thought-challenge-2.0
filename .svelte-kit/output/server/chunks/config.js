import { defineEnvVars } from "@sveltejs/kit/env";
import { handle_issues, validate } from "@sveltejs/kit/internal/env";
// src/env.ts
var variables = defineEnvVars({
	DEMO_MODE: { schema: (v) => v ?? "false" },
	SUPABASE_URL: { schema: (v) => v ?? "http://127.0.0.1:56321" },
	SUPABASE_ANON_KEY: { schema: (v) => v ?? "" },
	DEMO_PAYMENT_SECRET: { schema: (v) => v ?? "" },
	NEUTRAL_IDENTITY: { schema: (v) => v === "true" }
});
// .svelte-kit/generated/build/env/config.js
var issues = {};
var dynamic_private_env = {};
var explicit_public_env = {};
var rendered_env = {};
handle_issues(issues);
function set_env(env) {
	const issues = {};
	dynamic_private_env.DEMO_MODE = validate(variables, env.DEMO_MODE, "DEMO_MODE", issues);
	dynamic_private_env.SUPABASE_URL = validate(variables, env.SUPABASE_URL, "SUPABASE_URL", issues);
	dynamic_private_env.SUPABASE_ANON_KEY = validate(variables, env.SUPABASE_ANON_KEY, "SUPABASE_ANON_KEY", issues);
	dynamic_private_env.DEMO_PAYMENT_SECRET = validate(variables, env.DEMO_PAYMENT_SECRET, "DEMO_PAYMENT_SECRET", issues);
	dynamic_private_env.NEUTRAL_IDENTITY = validate(variables, env.NEUTRAL_IDENTITY, "NEUTRAL_IDENTITY", issues);
	handle_issues(issues);
}
export { variables as a, set_env as i, explicit_public_env as n, rendered_env as r, dynamic_private_env as t };

//# sourceMappingURL=config.js.map