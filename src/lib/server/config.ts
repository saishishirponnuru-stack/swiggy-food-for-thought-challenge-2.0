import * as env from '$app/env/private';
export function config() {
  const url = env.SUPABASE_URL ?? 'http://127.0.0.1:56321';
  if (env.DEMO_MODE !== 'true')
    throw new Error(
      'This private prototype requires DEMO_MODE=true. Pilot mode is not implemented.',
    );
  const host = new URL(url).hostname;
  if (!['localhost', '127.0.0.1'].includes(host))
    throw new Error('Only dedicated local Supabase is permitted.');
  if (!env.SUPABASE_ANON_KEY)
    throw new Error('Local Supabase is not configured. Follow README setup.');
  return { url, key: env.SUPABASE_ANON_KEY };
}
