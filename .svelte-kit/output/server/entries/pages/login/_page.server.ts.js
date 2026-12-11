import { fail, redirect } from "@sveltejs/kit";
import { z } from "zod";
// src/routes/login/+page.server.ts
var actions = { default: async ({ request, locals, url }) => {
	const form = await request.formData();
	const parsed = z.object({
		email: z.email(),
		password: z.string().min(8)
	}).safeParse(Object.fromEntries(form));
	if (!parsed.success) return fail(400, { message: "Enter a valid demo email and password." });
	const { error } = await locals.supabase.auth.signInWithPassword(parsed.data);
	if (error) return fail(400, { message: "Unable to sign in. Check your local demo account details." });
	const next = url.searchParams.get("next");
	if (next?.startsWith("/") && !next.startsWith("//") && next.length <= 2048) {
		const destination = new URL(next, url.origin);
		if (destination.origin === url.origin) redirect(303, destination.pathname + destination.search + destination.hash);
	}
	redirect(303, "/profile");
} };
export { actions };

//# sourceMappingURL=_page.server.ts.js.map