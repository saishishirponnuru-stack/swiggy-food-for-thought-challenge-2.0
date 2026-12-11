import { rpc } from '#lib/server/api.ts';
export async function GET({ locals }) {
  return Response.json(await rpc(locals, 'clock'), {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
