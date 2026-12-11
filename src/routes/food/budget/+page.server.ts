import { VENDOR } from '#lib/domain/model.ts';
export async function load({ locals }) {
  const { data, error } = await locals.supabase
    .from('menu_items')
    .select('*')
    .eq('vendor_id', VENDOR)
    .eq('internal_fixture', false)
    .eq('active', true)
    .order('sort');
  if (error) throw error;
  return { items: data };
}
