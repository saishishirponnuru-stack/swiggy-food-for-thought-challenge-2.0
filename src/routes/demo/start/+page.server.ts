import { error, fail, redirect } from '@sveltejs/kit';
import { config } from '#lib/server/config.ts';
import { env } from 'node:process';
function enabled(url: URL) {
  return (
    ['localhost', '127.0.0.1'].includes(url.hostname) &&
    config().url === 'http://127.0.0.1:56321' &&
    !!env.LOCAL_STUDENT_DEMO_PASSWORD
  );
}
export function load({ url }) {
  return { enabled: enabled(url) };
}
export const actions = {
  student: async ({ url, request, locals }) => {
    if (!enabled(url) || request.headers.get('origin') !== url.origin)
      error(403, 'Local demonstration only.');
    if (locals.user && locals.role !== 'student')
      return fail(409, { message: 'Open a separate browser profile for the student demo.' });
    const result = await locals.supabase.auth.signInWithPassword({
      email: 'walkthrough@campus.test',
      password: env.LOCAL_STUDENT_DEMO_PASSWORD!,
    });
    if (result.error) return fail(503, { message: 'Local demonstration login is unavailable.' });
    const member = await locals.supabase
      .from('memberships')
      .select('role')
      .eq('user_id', result.data.user.id)
      .single();
    if (member.data?.role !== 'student') {
      await locals.supabase.auth.signOut({ scope: 'local' });
      error(403, 'A student membership is required.');
    }
    redirect(303, '/');
  },
};
