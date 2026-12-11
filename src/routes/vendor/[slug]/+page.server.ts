import { load as catalogue } from '../../+page.server';
import { error } from '@sveltejs/kit';
import type { Item } from '#lib/domain/model.ts';
export async function load(event) {
  if (event.params.slug !== 'campus-canteen') error(404, 'Canteen not found.');
  const data = await catalogue(event);
  const selected =
    (data.items as Item[]).find((i) => i.id === event.url.searchParams.get('item')) ?? null;
  let favourite = false;
  if (selected && event.locals.user) {
    const { data: fav } = await event.locals.supabase
      .from('favourites')
      .select('item_id')
      .eq('user_id', event.locals.user.id)
      .eq('item_id', selected.id)
      .maybeSingle();
    favourite = !!fav;
  }
  return { ...data, selected, favourite };
}
