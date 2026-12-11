import { requireUser, rpc } from '#lib/server/api.ts';
import { redirect } from '@sveltejs/kit';
export async function load({ locals, url }) {
  if (!locals.user) redirect(303, '/login?next=' + encodeURIComponent(url.pathname + url.search));
  requireUser(locals, ['student']);
  const { data: preference } = await locals.supabase
    .from('preferences')
    .select('break_minutes')
    .eq('user_id', locals.user!.id)
    .maybeSingle();
  const minutes = Math.max(
      10,
      Math.min(60, Number(url.searchParams.get('minutes')) || preference?.break_minutes || 20),
    ),
    max = Number(url.searchParams.get('budget') ?? 80);
  if (!Number.isFinite(max) || max < 1 || max > 1000)
    return { candidates: [], minutes, max: 80, reason: 'INVALID', now: new Date().toISOString() };
  const result = await rpc(locals, 'quickpick', {
    minutes,
    budget: Math.round(max * 100),
    vegetarian: url.searchParams.get('veg') === '1',
  });
  return { ...result, minutes, max };
}
