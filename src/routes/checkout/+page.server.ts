import { getCart } from '#lib/server/cart.ts';
import { rpc } from '#lib/server/api.ts';
import { redirect } from '@sveltejs/kit';
export async function load(event) {
  if (!event.locals.user)
    redirect(303, '/login?next=' + encodeURIComponent('/checkout' + event.url.search));
  const data = await getCart(event.locals);
  const lines = data.cart.map((l) => ({
    item_id: l.item_id,
    quantity: l.quantity,
    price: l.currentPrice,
    options: l.options ?? [],
  }));
  const code = event.url.searchParams.get('group');
  const group = code ? await rpc(event.locals, 'group_get', { code }) : null;
  let slots = (lines.length ? await rpc(event.locals, 'offers', { lines }) : []) as string[];
  if (group)
    slots = slots.filter(
      (s) => Math.abs(new Date(s).getTime() - new Date(group.preferred_slot).getTime()) <= 300000,
    );
  return {
    ...data,
    slots,
    group,
    rewards: await rpc(event.locals, 'rewards'),
    serverTime: (await rpc(event.locals, 'clock')).now,
  };
}
