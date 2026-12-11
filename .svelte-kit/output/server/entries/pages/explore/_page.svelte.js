import "../../../chunks/server2.js";
import { t as Catalogue } from "../../../chunks/Catalogue.js";
// src/routes/explore/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data } = $$props;
		$$renderer.push(`<div class="page">`);
		if (data.favouritesMode) $$renderer.push(`<!--[0--><p class="eyebrow">YOUR SAVED FAVOURITES</p> <h1>A little more your taste.</h1>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		Catalogue($$renderer, {
			items: data.items,
			user: data.user,
			compact: true
		});
		$$renderer.push(`<!----></div>`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map