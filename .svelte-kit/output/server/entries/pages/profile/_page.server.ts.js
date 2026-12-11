import { redirect } from "@sveltejs/kit";
// src/routes/profile/+page.server.ts
async function load({ locals }) {
	if (!locals.user) return {
		preferences: null,
		notifications: []
	};
	const [{ data: preferences }, { data: notifications }] = await Promise.all([locals.supabase.from("preferences").select("*").eq("user_id", locals.user.id).maybeSingle(), locals.supabase.from("notifications").select("*").eq("user_id", locals.user.id).order("recorded_at", { ascending: false }).limit(20)]);
	return {
		preferences,
		notifications: notifications ?? []
	};
}
var actions = { logout: async ({ locals }) => {
	await locals.supabase.auth.signOut();
	redirect(303, "/");
} };
export { actions, load };

//# sourceMappingURL=_page.server.ts.js.map