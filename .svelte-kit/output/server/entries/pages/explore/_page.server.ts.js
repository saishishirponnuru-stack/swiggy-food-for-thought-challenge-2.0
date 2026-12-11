import { t as load$1 } from "../../../chunks/_page.server.js";
// src/routes/explore/+page.server.ts
async function load(event) {
	const data = await load$1(event);
	if (event.url.searchParams.get("saved") !== "1") return {
		...data,
		favouritesMode: false
	};
	if (!event.locals.user) return {
		...data,
		items: [],
		favouritesMode: true
	};
	const { data: saved } = await event.locals.supabase.from("favourites").select("item_id").eq("user_id", event.locals.user.id);
	const ids = new Set((saved ?? []).map((s) => s.item_id));
	return {
		...data,
		items: data.items.filter((i) => ids.has(i.id)),
		favouritesMode: true
	};
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map