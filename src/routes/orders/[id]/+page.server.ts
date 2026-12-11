import { requireUser, rpc } from '#lib/server/api.ts';
import { error } from '@sveltejs/kit';
export async function load({ locals, params }) {
  const user = requireUser(locals, ['student']);
  await rpc(locals, 'sweep');
  const { data } = await locals.supabase
    .from('orders')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single();
  if (!data) error(404, 'Order not found.');
  return { order: data };
}
