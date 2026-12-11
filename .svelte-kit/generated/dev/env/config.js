import { variables } from "../../../../src/env.ts";
import { validate, handle_issues } from '@sveltejs/kit/internal/env';

const issues = {};

export { variables }

export const dynamic_private_env = {};

export const explicit_public_env = {};

export const rendered_env = {};

handle_issues(issues);

export function set_env(env) {
	const issues = {};
	const DEMO_MODE = validate(variables, env.DEMO_MODE, "DEMO_MODE", issues);
	dynamic_private_env.DEMO_MODE = DEMO_MODE;
	const SUPABASE_URL = validate(variables, env.SUPABASE_URL, "SUPABASE_URL", issues);
	dynamic_private_env.SUPABASE_URL = SUPABASE_URL;
	const SUPABASE_ANON_KEY = validate(variables, env.SUPABASE_ANON_KEY, "SUPABASE_ANON_KEY", issues);
	dynamic_private_env.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;
	const DEMO_PAYMENT_SECRET = validate(variables, env.DEMO_PAYMENT_SECRET, "DEMO_PAYMENT_SECRET", issues);
	dynamic_private_env.DEMO_PAYMENT_SECRET = DEMO_PAYMENT_SECRET;
	const NEUTRAL_IDENTITY = validate(variables, env.NEUTRAL_IDENTITY, "NEUTRAL_IDENTITY", issues);
	dynamic_private_env.NEUTRAL_IDENTITY = NEUTRAL_IDENTITY;
	handle_issues(issues);
}

set_env({DEMO_MODE:"true",SUPABASE_URL:"http://127.0.0.1:56321",SUPABASE_ANON_KEY:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0",DEMO_PAYMENT_SECRET:"490ec8c149d4404c2d74feba6bfd1d10ab5724f333cc23025bdce64f423c5c2d"});