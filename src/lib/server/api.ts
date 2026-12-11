import { error } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { friendlyError } from '#lib/domain/errors.ts';
export function requireUser(locals: App.Locals, roles?: string[]) {
  if (!locals.user) error(401, 'Sign in to your local demo account.');
  if (roles && !roles.includes(locals.role ?? ''))
    error(403, 'This account does not have permission.');
  return locals.user;
}
export async function rpc(
  locals: App.Locals,
  action: string,
  payload: Record<string, unknown> = {},
) {
  requireUser(locals);
  const { data, error: problem } = await locals.supabase.rpc('campus_api', { action, payload });
  if (problem) {
    console.warn('Campus operation rejected', {
      action,
      code: problem.message
        .split(':')[0]
        .replace(/[^A-Z_]/g, '')
        .slice(0, 60),
    });
    error(400, friendlyError(problem.message));
  }
  if (data?.error) error(400, friendlyError(data.error));
  return data;
}
export async function body(event: RequestEvent) {
  if (event.request.headers.get('origin') !== event.url.origin)
    error(403, 'Request origin rejected.');
  const text = await event.request.text();
  if (text.length > 65536) error(413, 'Request is too large.');
  try {
    return JSON.parse(text);
  } catch {
    error(400, 'Invalid request.');
  }
}
