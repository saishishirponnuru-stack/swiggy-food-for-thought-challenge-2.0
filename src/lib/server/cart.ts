import { requireUser } from '#lib/server/api.ts';
import type { Line, Item } from '#lib/domain/model.ts';
import { unitPrice } from '#lib/domain/food.ts';
export async function getCart(locals: App.Locals) {
  requireUser(locals, ['student']);
  const { data: cart, error } = await locals.supabase
    .from('carts')
    .select('lines,revision')
    .maybeSingle();
  if (error) throw error;
  const lines: Line[] = cart?.lines ?? [];
  const ids = [...new Set(lines.map((l) => l.item_id))];
  const { data: items, error: problem } = ids.length
    ? await locals.supabase.from('menu_items').select('*').in('id', ids)
    : { data: [], error: null };
  if (problem) throw problem;
  return {
    revision: cart?.revision ?? 0,
    cart: lines
      .map((l) => {
        const item = (items as Item[])?.find((i) => i.id === l.item_id);
        return { ...l, item, currentPrice: item ? unitPrice(item, l.options) : l.price };
      })
      .filter((l) => l.item),
    items: (items ?? []) as Item[],
  };
}
