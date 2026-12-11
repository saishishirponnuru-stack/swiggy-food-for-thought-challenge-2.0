import { rpc, requireUser } from '#lib/server/api.ts';
import { isHttpError, redirect } from '@sveltejs/kit';
import { invitationCode } from '#lib/domain/invitations.ts';
export async function load({ locals, params }) {
  requireUser(locals, ['student']);
  const code = invitationCode(params.code);
  if (!code)
    return { group: null, code: params.code, invitationError: 'This invitation is not valid.' };
  try {
    return { group: await rpc(locals, 'group_get', { code }), code };
  } catch (e) {
    if (isHttpError(e))
      return {
        group: null,
        code,
        invitationError:
          e.body.message === 'Join this invitation to see your group.' ? null : e.body.message,
      };
    throw e;
  }
}
export const actions = {
  default: async ({ locals, params }) => {
    const code = invitationCode(params.code);
    if (!code) redirect(303, '/together');
    await rpc(locals, 'group_join', { code });
    redirect(303, `/together/${params.code}`);
  },
};
