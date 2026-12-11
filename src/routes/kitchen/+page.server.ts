import { operations } from '#lib/server/operations.ts';
export async function load({ locals }) {
  return operations(locals, ['manager', 'kitchen', 'operator']);
}
