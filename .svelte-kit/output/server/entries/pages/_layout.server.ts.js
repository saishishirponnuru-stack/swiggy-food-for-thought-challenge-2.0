import { t as operating } from "../../chunks/operating.js";
import { r as rpc } from "../../chunks/api.js";
import { r as NEUTRAL_IDENTITY } from "../../chunks/private.js";
import { t as getCart } from "../../chunks/cart.js";
// src/routes/+layout.server.ts
async function load({ locals }) {
	const [cartData, clock, { data: campusOutlet }, { data: preferences }] = await Promise.all([
		locals.user && locals.role === "student" ? getCart(locals) : Promise.resolve({
			cart: [],
			revision: 0
		}),
		locals.user ? rpc(locals, "clock") : Promise.resolve(null),
		locals.supabase.from("vendors").select("counter_name,open_minute,close_minute,holidays,working_days,paused").eq("id", "10000000-0000-4000-8000-000000000001").maybeSingle(),
		locals.user ? locals.supabase.from("preferences").select("break_minutes").eq("user_id", locals.user.id).maybeSingle() : Promise.resolve({ data: null })
	]);
	const cartLines = cartData.cart.map(({ item, ...line }) => ({
		...line,
		name: item.name,
		image: item.image
	}));
	const cartCount = cartLines.reduce((sum, line) => sum + line.quantity, 0);
	return {
		operating: clock && campusOutlet ? operating(clock.now, campusOutlet) : null,
		pickupCounter: campusOutlet?.counter_name ?? "Counter A",
		outletHours: campusOutlet ? `${String(Math.floor(campusOutlet.open_minute / 60)).padStart(2, "0")}:${String(campusOutlet.open_minute % 60).padStart(2, "0")}–${String(Math.floor(campusOutlet.close_minute / 60)).padStart(2, "0")}:${String(campusOutlet.close_minute % 60).padStart(2, "0")}` : "09:00–17:30",
		clock,
		breakMinutes: preferences?.break_minutes ?? 20,
		user: locals.user ? {
			id: locals.user.id,
			email: locals.user.email
		} : null,
		role: locals.role,
		vendor: locals.vendor,
		cartCount,
		cartLines,
		cartVersion: cartData.revision,
		neutral: NEUTRAL_IDENTITY
	};
}
export { load };

//# sourceMappingURL=_layout.server.ts.js.map