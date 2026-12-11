import { getCart } from '#lib/server/cart.ts';
import { redirect } from '@sveltejs/kit';
export async function load({ locals }) {
  if (!locals.user) redirect(303, '/login?next=/cart');
  return getCart(locals);
}
