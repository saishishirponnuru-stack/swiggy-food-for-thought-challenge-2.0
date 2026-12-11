import { rpc, requireUser } from '#lib/server/api.ts';
export async function load({ locals }) {
  requireUser(locals, ['display', 'manager', 'operator']);
  return {
    tokens: (await rpc(locals, 'display')) as { token: string; status: string; counter: string }[],
    fetched: new Date().toISOString(),
  };
}
