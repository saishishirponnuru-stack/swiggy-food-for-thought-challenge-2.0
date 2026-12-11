import { load as catalogue } from '../+page.server';
export async function load(event) {
  const data = await catalogue(event);
  if (event.url.searchParams.get('saved') !== '1') return { ...data, favouritesMode: false };
  if (!event.locals.user) return { ...data, items: [], favouritesMode: true };
  const { data: saved } = await event.locals.supabase
    .from('favourites')
    .select('item_id')
    .eq('user_id', event.locals.user.id);
  const ids = new Set((saved ?? []).map((s) => s.item_id));
  return { ...data, items: data.items.filter((i) => ids.has(i.id)), favouritesMode: true };
}
