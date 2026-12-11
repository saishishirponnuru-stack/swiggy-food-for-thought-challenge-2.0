import { rpc } from '#lib/server/api.ts';
export async function load({ locals }: { locals: App.Locals }) {
  const [{ data: items, error }, { data: vendors }] = await Promise.all([
    locals.supabase
      .from('menu_items')
      .select('*')
      .eq('vendor_id', '10000000-0000-4000-8000-000000000001')
      .eq('internal_fixture', false)
      .order('sort'),
    locals.supabase.from('vendors').select('*').eq('id', '10000000-0000-4000-8000-000000000001'),
  ]);
  const personal = locals.user && locals.role === 'student';
  const [{ data: orders }, rewards] = await Promise.all([
    personal
      ? locals.supabase
          .from('orders')
          .select('id,token,status,slot,items')
          .eq('user_id', locals.user!.id)
          .eq('internal_fixture', false)
          .order('recorded_at', { ascending: false })
          .limit(12)
      : Promise.resolve({ data: [] }),
    personal ? rpc(locals, 'rewards') : Promise.resolve(null),
  ]);
  return {
    activeOrder:
      orders?.find((o) =>
        ['HELD', 'CONFIRMED', 'ACCEPTED', 'PREPARING', 'READY'].includes(o.status),
      ) ?? null,
    previousItems: (
      (orders?.find((o) => o.status === 'COLLECTED')?.items ?? []) as { item_id?: string }[]
    )
      .map((line) => items?.find((i) => i.id === line.item_id))
      .filter((i) => i?.active)
      .slice(0, 4),
    rewards,
    items: items ?? [],
    vendors: vendors ?? [],
    catalogueError: error
      ? 'The local catalogue is unavailable. Check that Supabase is running.'
      : null,
  };
}
