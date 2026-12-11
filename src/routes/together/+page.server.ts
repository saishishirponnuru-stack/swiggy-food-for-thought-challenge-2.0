import { requireUser, rpc } from '#lib/server/api.ts';
import { fail, redirect, isHttpError } from '@sveltejs/kit';
import { invitationCode } from '#lib/domain/invitations.ts';
export async function load({ locals }) {
  if (!locals.user) redirect(303, '/login?next=/together');
  requireUser(locals, ['student']);
  return { clock: await rpc(locals, 'clock'), ...(await rpc(locals, 'group_options')) };
}
export const actions = {
  create: async ({ locals, request }) => {
    const f = await request.formData();
    let result;
    try {
      const slot = String(f.get('slot'));
      result = await rpc(locals, 'group_create', {
        slot: /Z$|[+-]\d\d:\d\d$/.test(slot) ? slot : slot + ':00+05:30',
      });
    } catch (e) {
      return fail(400, {
        message: isHttpError(e) ? e.body.message : 'Unable to create this group.',
      });
    }
    redirect(303, `/together/${result.code}`);
  },
  join: async ({ locals, request }) => {
    const f = await request.formData(),
      code = invitationCode(String(f.get('code')));
    if (!code)
      return fail(400, { message: 'Paste the 16-character code or your private invitation link.' });
    try {
      await rpc(locals, 'group_join', { code });
    } catch (e) {
      return fail(400, { message: isHttpError(e) ? e.body.message : 'Unable to join this group.' });
    }
    redirect(303, `/together/${code}`);
  },
};
