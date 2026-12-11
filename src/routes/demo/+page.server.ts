import { requireUser, rpc } from '#lib/server/api.ts';
import { operating } from '#lib/domain/operating.ts';
import { VENDOR } from '#lib/domain/model.ts';
export async function load({ locals }) {
  requireUser(locals, ['operator']);
  const [clock, v] = await Promise.all([
    rpc(locals, 'clock'),
    locals.supabase.from('vendors').select('*').eq('id', VENDOR).single(),
  ]);
  if (!v.data) throw Error('Outlet unavailable');
  return {
    clock,
    status: operating(clock.now, v.data),
    preset: operating('2026-12-07T00:00:00+05:30', v.data).date,
  };
}
