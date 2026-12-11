import { rpc, requireUser } from '#lib/server/api.ts';
import { redirect } from '@sveltejs/kit';
import type { Database } from '#lib/database.types.ts';
import type { Item } from '#lib/domain/model.ts';
import { unitPrice, defaultOptions, optionGroups } from '#lib/domain/food.ts';
type Drop = Database['public']['Tables']['food_batches']['Row'] & {
  item: Item;
  remaining: number;
  confirmed_portions: number;
  reminder: boolean;
};
export async function load({ locals, url }) {
  if (!locals.user) redirect(303, '/login?next=/food/drops');
  requireUser(locals, ['student']);
  const past = url.searchParams.get('view') === 'past';
  const [batches, clock] = await Promise.all([
    rpc(locals, 'drop_list', {
      view: past ? 'past' : 'current',
      campaign: url.searchParams.get('campaign'),
    }),
    rpc(locals, 'clock'),
  ]);
  const drops = await Promise.all(
    (batches as Drop[]).map(async (batch) => {
      const options = defaultOptions(batch.item),
        price = unitPrice(batch.item, options),
        units =
          1 +
          optionGroups(batch.item)
            .flatMap((g) => g.options)
            .filter((o) => options.includes(o.id))
            .reduce((s, o) => s + (o.units ?? 0), 0);
      const remaining = Math.min(
        batch.remaining,
        Math.floor(Math.max(0, batch.item.stock - batch.item.walk_in_stock) / units),
      );
      const available =
        !batch.paused &&
        !batch.cancelled_at &&
        remaining > 0 &&
        batch.item.active &&
        new Date(batch.collection_end) > new Date(clock.now) &&
        (!batch.release_at || new Date(batch.release_at) <= new Date(clock.now));
      const offers: string[] = available
        ? await rpc(locals, 'offers', {
            lines: [{ item_id: batch.item.id, quantity: 1, price, options }],
          })
        : [];
      return {
        ...batch,
        item: { ...batch.item, price },
        remaining,
        slots: offers.filter(
          (s) =>
            new Date(s) >= new Date(batch.collection_start) &&
            new Date(s) < new Date(batch.collection_end),
        ),
      };
    }),
  );
  return { drops, clock, past };
}
