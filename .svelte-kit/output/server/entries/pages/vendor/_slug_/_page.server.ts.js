import { t as load$1 } from "../../../../chunks/_page.server.js";
import { error } from "@sveltejs/kit";
// src/routes/vendor/[slug]/+page.server.ts
async function load(event) {
	if (event.params.slug !== "campus-canteen") error(404, "Canteen not found.");
	const data = await load$1(event);
	const selected = data.items.find((i) => i.id === event.url.searchParams.get("item")) ?? null;
	let favourite = false;
	if (selected && event.locals.user) {
		const { data: fav } = await event.locals.supabase.from("favourites").select("item_id").eq("user_id", event.locals.user.id).eq("item_id", selected.id).maybeSingle();
		favourite = !!fav;
	}
	return {
		...data,
		selected,
		favourite
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map