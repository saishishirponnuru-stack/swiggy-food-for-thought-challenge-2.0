import { requireUser, rpc } from '#lib/server/api.ts';
import { redirect } from '@sveltejs/kit';
export async function load({ locals }) {
  if (!locals.user) redirect(303, '/login?next=/rewards');
  requireUser(locals, ['student']);
  return { rewards: await rpc(locals, 'rewards'), clock: await rpc(locals, 'clock') };
}
