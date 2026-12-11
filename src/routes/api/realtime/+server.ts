import { config } from '#lib/server/config.ts';
import { requireUser } from '#lib/server/api.ts';
export async function GET({ locals }) {
  const user = requireUser(locals);
  const {
    data: { session },
  } = await locals.supabase.auth.getSession();
  const c = config();
  return Response.json({
    url: c.url,
    key: c.key,
    token: session?.access_token,
    topic:
      locals.vendor && locals.role !== 'student' ? 'vendor:' + locals.vendor : 'user:' + user.id,
  });
}
