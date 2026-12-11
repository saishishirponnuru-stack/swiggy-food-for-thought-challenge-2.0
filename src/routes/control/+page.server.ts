import { rpc, requireUser } from '#lib/server/api.ts';
export async function load({ locals }) {
  requireUser(locals, ['admin', 'operator']);
  const [aggregate, overview, capacity] = await Promise.all([
    rpc(locals, 'control'),
    rpc(locals, 'campus_overview'),
    rpc(locals, 'capacity_summary'),
  ]);
  return { aggregate, overview, capacity };
}
