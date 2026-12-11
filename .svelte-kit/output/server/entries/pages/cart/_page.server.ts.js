import { t as getCart } from "../../../chunks/cart.js";
import { redirect } from "@sveltejs/kit";
// src/routes/cart/+page.server.ts
async function load({ locals }) {
	if (!locals.user) redirect(303, "/login?next=/cart");
	return getCart(locals);
}
export { load };

//# sourceMappingURL=_page.server.ts.js.map