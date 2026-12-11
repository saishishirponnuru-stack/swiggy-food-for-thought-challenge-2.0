import { requireUser, rpc } from '#lib/server/api.ts';
import type { Order, Item } from '#lib/domain/model.ts';
export type Job = {
  id: string;
  order_id: string;
  station: string;
  name: string;
  quantity: number;
  done: boolean;
};
export type Station = { id: string; parallel: number; walk_in: number; paused: boolean };
export async function operations(locals: App.Locals, roles = ['manager', 'operator']) {
  requireUser(locals, roles);
  const [
    { data: orders },
    { data: jobs },
    { data: items },
    { data: stations },
    { data: vendor },
    { data: feedback },
  ] = await Promise.all([
    locals.supabase
      .from('orders')
      .select('*')
      .eq('vendor_id', locals.vendor!)
      .neq('status', 'HELD')
      .order('recorded_at', { ascending: false })
      .limit(200),
    locals.supabase.from('preparation_jobs').select('*'),
    locals.supabase
      .from('menu_items')
      .select('*')
      .neq('category', 'QA')
      .eq('vendor_id', locals.vendor!)
      .order('sort'),
    locals.supabase.from('stations').select('*'),
    locals.supabase.from('vendors').select('*').eq('id', locals.vendor!).single(),
    locals.supabase
      .from('feedback')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50),
  ]);
  const [{ data: batches }, clock] = await Promise.all([
    locals.supabase
      .from('food_batches')
      .select('*')
      .eq('vendor_id', locals.vendor!)
      .order('collection_start', { ascending: false }),
    rpc(locals, 'clock'),
  ]);
  const [{ data: campaigns }, { data: activeOrders }, { data: ledger }] = await Promise.all([
    locals.supabase.from('reward_campaigns').select('*').eq('vendor_id', locals.vendor!),
    locals.supabase
      .from('orders')
      .select('*')
      .eq('vendor_id', locals.vendor!)
      .in('status', ['CONFIRMED', 'ACCEPTED', 'PREPARING', 'READY'])
      .order('slot')
      .limit(1000),
    locals.supabase
      .from('stock_ledger')
      .select('*')
      .eq('vendor_id', locals.vendor!)
      .order('created_at', { ascending: false })
      .limit(30),
  ]);
  const combined = [
    ...new Map(
      [...(orders ?? []), ...(activeOrders ?? [])].map((order) => [order.id, order]),
    ).values(),
  ].sort((a, b) => (b.recorded_at ?? b.created_at).localeCompare(a.recorded_at ?? a.created_at));
  return {
    campaigns: campaigns ?? [],
    ledger: ledger ?? [],
    businessOrders: (orders ?? []).filter((o) => !o.internal_fixture) as Order[],
    batches: batches ?? [],
    clock,
    orders: combined as Order[],
    jobs: (jobs ?? []) as Job[],
    items: (items ?? []) as Item[],
    stations: (stations ?? []) as Station[],
    outlet: vendor,
    feedback: feedback ?? [],
  };
}
