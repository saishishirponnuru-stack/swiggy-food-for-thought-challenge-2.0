import { requireUser } from '#lib/server/api.ts';
export async function load({ locals }) {
  requireUser(locals, ['pickup', 'manager', 'operator']);
  return {};
}
